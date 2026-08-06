from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from backend.src.config.settings import settings
from backend.src.api.router import api_router
from backend.src.middleware.auth import get_current_user
from backend.src.core.exceptions import ApiException
from backend.src.database.session import engine, Base
from backend.src.database.models import Complaint, Prediction, User, Feedback, KnowledgeBase

def create_application() -> FastAPI:
    app = FastAPI(
        title="IntelliResolve AI",
        description="Enterprise Customer Complaint Intelligence Platform",
        version="1.0.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc"
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix="/api/v1")

    @app.exception_handler(ApiException)
    async def api_exception_handler(request, exc: ApiException):
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": exc.detail, "status_code": exc.status_code}
        )

    @app.get("/")
    async def root():
        return {"message": "IntelliResolve AI API", "version": "1.0.0"}

    @app.get("/api/v1/health")
    async def health_check():
        return {"status": "healthy", "database": "connected"}

    return app

app = create_application()

if __name__ == "__main__":
    import uvicorn
    Base.metadata.create_all(bind=engine)
    uvicorn.run(app, host="0.0.0.0", port=8000)