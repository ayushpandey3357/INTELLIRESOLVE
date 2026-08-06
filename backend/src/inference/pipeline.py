import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, pipeline
from backend.src.ai_models.classifier import ComplaintClassifier, SentimentAnalyzer
from sentence_transformers import SentenceTransformer
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
import numpy as np
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

class InferencePipeline:
    def __init__(self, model_path: str, chroma_path: str):
        self.classifier = ComplaintClassifier(num_labels=10)
        self.sentiment_analyzer = SentimentAnalyzer()
        self.summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        self.embedder = SentenceTransformer('all-MiniLM-L6-v2')
        self.chroma_client = chromadb.PersistentClient(path=chroma_path)
        self.collections = {}

    def _get_collection(self, name: str):
        if name not in self.collections:
            try:
                self.collections[name] = self.chroma_client.get_collection(name)
            except:
                self.collections[name] = self.chroma_client.create_collection(
                    name, embedding_function=SentenceTransformerEmbeddingFunction()
                )
        return self.collections[name]

    def full_predict(self, complaint_id: int, text: str, metadata: Dict = None) -> Dict[str, Any]:
        results = {}

        # Classification
        classification = self.classifier.predict([text])
        results["category"] = classification["predictions"][0]
        results["category_confidence"] = classification["confidences"][0]

        # Sentiment Analysis
        sentiment = self.sentiment_analyzer.analyze(text)
        results["sentiment"] = sentiment["sentiment"]
        results["sentiment_scores"] = sentiment["scores"]

        # Summary Generation
        summary_result = self.summarizer(text, max_length=150, min_length=50, do_sample=False)
        results["summary"] = summary_result[0]["summary_text"] if summary_result else text[:200]

        # Confidence Score
        results["confidence_score"] = float(
            (results["category_confidence"] + results["sentiment_scores"].get("positive", 0.5)) / 2
        )

        # Severity determination
        severity_keywords = {
            "high": ["urgent", "emergency", "critical", "immediately", "help", "stop", "broken"],
            "medium": ["complaint", "issue", "problem", "error", "slow", "delay", "wrong"],
            "low": ["feedback", "suggestion", "note", "question", "inquiry"]
        }
        text_lower = text.lower()
        results["severity"] = "low"
        for severity, keywords in severity_keywords.items():
            if any(kw in text_lower for kw in keywords):
                results["severity"] = severity
                break

        # Priority
        results["priority"] = "high" if "urgent" in text_lower or results["severity"] == "high" else "medium"

        return results

    def find_similar_complaints(self, text: str, n_results: int = 5) -> List[Dict]:
        collection = self._get_collection("complaints")
        query_embedding = self.embedder.encode([text])
        results = collection.query(
            query_embeddings=query_embedding.tolist(),
            n_results=n_results
        )
        return list(zip(results.get("ids", [[]])[0], results.get("documents", [[]])[0], results.get("metadatas", [[]])[0]))

    def get_resolution_recommendation(self, category: int, severity: str) -> str:
        recommendations = {
            0: "Escalate to technical team immediately",
            1: "Assign to quality assurance department",
            2: "Route to customer support lead",
            3: "Process through standard workflow"
        }
        return recommendations.get(category, "Handle through standard procedures")

    def generate_reply(self, text: str, sentiment: str, severity: str) -> str:
        reply_templates = {
            ("positive", "low"): "Thank you for your feedback! We're glad to hear you're satisfied with our service.",
            ("neutral", "medium"): "Thank you for reaching out. We've noted your concern and will look into it shortly.",
            ("negative", "high"): "We sincerely apologize for the inconvenience. Your issue has been escalated to our senior team and we will contact you within 1 hour.",
        }
        key = (sentiment, severity)
        return reply_templates.get(key, "Thank you for your message. We have received it and will respond as soon as possible.")

    def explain_prediction(self, text: str) -> Dict[str, Any]:
        explainer = shap.Explainer(self.classifier.model, self.classifier.tokenizer)
        shap_values = explainer([text])
        return {
            "tokens": shap_values.data[0] if hasattr(shap_values, 'data') else [],
            "shap_values": shap_values.values[0].tolist() if hasattr(shap_values.values, '__getitem__') else []
        }

    def batch_predict(self, texts: List[str]) -> List[Dict]:
        results = []
        for text in texts:
            result = self.full_predict(complaint_id=0, text=text)
            results.append(result)
        return results