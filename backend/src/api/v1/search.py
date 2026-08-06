from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from backend.src.database.session import get_db
from backend.src.database.models import Complaint, KnowledgeBase
from backend.src.services.search_service import SearchService
from backend.src.schemas.complaint_schema import ComplaintResponse
from backend.src.middleware.auth import get_current_user

router = APIRouter()

@router.get("/complaints/", response_model=List[ComplaintResponse])
async def search_complaints(
    q: Optional[str] = Query(None, description="Search query"),
    category: Optional[str] = Query(None, description="Filter by category"),
    min_confidence: Optional[float] = Query(None, ge=0.0, le=1.0),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    service = SearchService(db)
    results = service.search_complaints(
        query=q,
        category=category,
        min_confidence=min_confidence,
        skip=skip,
        limit=limit,
    )
    return results

@router.get("/knowledge-base/")
async def search_knowledge_base(
    q: str = Query(..., description="Search query"),
    category: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    service = SearchService(db)
    results = service.search_knowledge_base(
        query=q,
        category=category,
        skip=skip,
        limit=limit,
    )
    return {"results": results, "count": len(results)}

@router.get("/similar/{complaint_id}")
async def find_similar(
    complaint_id: int,
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    service = SearchService(db)
    results = service.find_similar_complaints(complaint_id, limit=limit)
    return {"similar_complaints": results}