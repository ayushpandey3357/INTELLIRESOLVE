from fastapi import APIRouter

from backend.src.api.v1.endpoints.complaints import router as complaint_router
from backend.src.api.v1.endpoints.predictions import router as prediction_router
from backend.src.api.v1.endpoints.auth import router as auth_router
from backend.src.api.v1.endpoints.admin import router as admin_router
from backend.src.api.v1.endpoints.search import router as search_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(complaint_router, prefix="/complaints", tags=["complaints"])
api_router.include_router(prediction_router, prefix="/predictions", tags=["predictions"])
api_router.include_router(search_router, prefix="/search", tags=["search"])
api_router.include_router(admin_router, prefix="/admin", tags=["admin"])