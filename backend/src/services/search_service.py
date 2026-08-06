import logging
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import numpy as np
from backend.src.database.models import Complaint, Prediction, KnowledgeBase
from sentence_transformers import SentenceTransformer
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction

logger = logging.getLogger(__name__)

class SearchService:
    """Handles semantic and keyword search across complaints and knowledge base."""

    def __init__(self, db: Session):
        self.db = db
        self.embedder = SentenceTransformer('all-MiniLM-L6-v2')

        # Initialize ChromaDB client
        try:
            self.chroma_client = chromadb.PersistentClient(
                path="/app/chroma_db",
                settings=chromadb.Settings(allow_reset=True)
            )
            self._embedding_func = SentenceTransformerEmbeddingFunction()
        except Exception as e:
            logger.warning(f"ChromaDB initialization failed: {e}")
            self.chroma_client = None
            self._embedding_func = None

        self.collections = {}

    def _get_collection(self, name: str):
        if self.chroma_client is None:
            raise RuntimeError("ChromaDB client not initialized")

        if name not in self.collections:
            try:
                self.collections[name] = self.chroma_client.get_collection(name)
            except Exception:
                self.collections[name] = self.chroma_client.create_collection(
                    name=name,
                    embedding_function=self._embedding_func
                )
        return self.collections[name]

    def search_complaints(
        self,
        query: Optional[str],
        category: Optional[str],
        min_confidence: Optional[float],
        skip: int = 0,
        limit: int = 100
    ) -> List[Complaint]:
        """Search complaints with filters and optional semantic similarity."""
        q = self.db.query(Complaint)

        if query:
            q = q.filter(
                (Complaint.text.icontains(query)) |
                (Complaint.category.ilike(f"%{query}%"))
            )
        if category:
            q = q.filter(Complaint.category == category)

        results = q.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()

        # Filter by confidence if specified
        if min_confidence is not None:
            filtered = []
            for complaint in results:
                pred = self.db.query(Prediction).filter(
                    Prediction.complaint_id == complaint.id
                ).first()
                if pred and pred.confidence_score >= min_confidence:
                    filtered.append(complaint)
            results = filtered

        return results

    def search_knowledge_base(
        self,
        query: str,
        category: Optional[str] = None,
        skip: int = 0,
        limit: int = 50
    ) -> List[KnowledgeBase]:
        """Search knowledge base articles with keyword matching."""
        q = self.db.query(KnowledgeBase)

        if query:
            q = q.filter(
                (KnowledgeBase.content.ilike(f"%{query}%")) |
                (KnowledgeBase.title.ilike(f"%{query}%"))
            )
        if category:
            q = q.filter(KnowledgeBase.category == category)

        return q.offset(skip).limit(limit).all()

    def find_similar_complaints(self, complaint_id: int, limit: int = 5) -> List[Dict[str, Any]]:
        """Find semantically similar complaints using ChromaDB."""
        complaint = self.db.query(Complaint).filter(Complaint.id == complaint_id).first()
        if not complaint:
            return []

        try:
            collection = self._get_collection("complaints")
            query_embedding = self.embedder.encode([complaint.text])
            results = collection.query(
                query_embeddings=query_embedding.tolist(),
                n_results=limit + 1  # +1 because it includes itself
            )

            similar = []
            ids = results.get("ids", [[]])[0]
            documents = results.get("documents", [[]])[0]
            metadatas = results.get("metadatas", [[]])[0]

            for idx, doc_id in enumerate(ids):
                if str(doc_id) == str(complaint_id) and idx == 0:
                    continue
                similar.append({
                    "id": int(doc_id) if doc_id.isdigit() else doc_id,
                    "text": documents[idx] if idx < len(documents) else "",
                    "metadata": metadatas[idx] if idx < len(metadatas) else {}
                })

            return similar[:limit]
        except Exception as e:
            logger.warning(f"Semantic search failed, falling back to keyword: {e}")
            # Fallback to keyword-based similarity
            keywords = complaint.text.lower().split()[:5]
            q = self.db.query(Complaint).filter(
                Complaint.text.ilike(f"%{keywords[0]}%")
            )
            similar = []
            for c in q.limit(limit).all():
                if c.id != complaint_id:
                    similar.append({
                        "id": c.id,
                        "text": c.text,
                        "category": c.category or "unknown"
                    })
            return similar

    def add_to_knowledge_base(self, complaint_id: int, resolution: str, category: str = None):
        """Add a resolved complaint to the knowledge base."""
        complaint = self.db.query(Complaint).filter(Complaint.id == complaint_id).first()
        if not complaint:
            logger.warning(f"Cannot add to knowledge base: complaint {complaint_id} not found")
            return

        kb_entry = KnowledgeBase(
            title=f"{complaint.category or 'General'} - Resolution",
            content=f"Complaint: {complaint.text}\nResolution: {resolution}",
            category=category or complaint.category or "general",
            tags=f"resolved,complaint_{complaint.id}"
        )
        self.db.add(kb_entry)
        self.db.commit()
        logger.info(f"Added knowledge base entry for complaint {complaint_id}")

    def index_complaint(self, complaint_id: int, text: str):
        """Index a complaint in ChromaDB for semantic search."""
        if self.chroma_client is None:
            return

        try:
            collection = self._get_collection("complaints")
            collection.add(
                ids=[str(complaint_id)],
                documents=[text],
                metadatas=[{"id": complaint_id}]
            )
            logger.info(f"Indexed complaint {complaint_id} in ChromaDB")
        except Exception as e:
            logger.warning(f"Failed to index complaint {complaint_id}: {e}")