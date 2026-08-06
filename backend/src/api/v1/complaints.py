from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from backend.src.database.session import get_db
from backend.src.services.service import (
    ComplaintService,
    PredictionService,
    UserService
)
from backend.src.schemas.complaint import (
    ComplaintCreate, ComplaintResponse,
    PredictionResponse, PredictionCreate
)
from backend.src.services.exceptions import (
    ValidationError, AuthenticationError,
    ResourceNotFound, AuthorizationError
)
from backend.src.middleware.auth import get_current_user, require_role

router = APIRouter()

@router.post("/complaints/", response_model=ComplaintResponse)
async def create_complaint(
    complaint_data: ComplaintCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    service = ComplaintService(db)
    try:
        complaint = service.create_complaint(
            user_id=current_user["user_id"],
            text=complaint_data.text,
            category=complaint_data.category,
            images=complaint_data.images,
            audio_file=complaint_data.audio_file
        )
        return complaint
    except ValidationError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/complaints/{complaint_id}/predict/", response_model=PredictionResponse)
async def predict_complaint(
    complaint_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    prediction_service = PredictionService(db)

    try:
        # Verify complaint belongs to user or user is admin
        complaint = complaint_service.db.query(Complaint).filter(
            Complaint.id == complaint_id
        ).first()

        if not complaint:
            raise ResourceNotFound("complaint", complaint_id)
        if complaint.user_id != current_user["user_id"]:
            require_role(current_user["role"], ["admin", "manager"])

        result = prediction_service.predict_complaint(complaint_id)
        return result
    except AuthenticationError:
        raise HTTPException(status_code=401, detail="Unauthorized")
    except AuthorizationError:
        raise HTTPException(status_code=403, detail="Forbidden")
    except ResourceNotFound as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/auth/register", response_model=dict)
async def register_user(
    user_data: dict,
    db: Session = Depends(get_db)
):
    service = UserService(db)
    try:
        user = service.register(
            username=user_data["username"],
            email=user_data["email"],
            password=user_data["password"]
        )
        return {"id": user.id, "username": user.username, "email": user.email}
    except ValidationError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/auth/login")
async def login_user(
    credentials: dict,
    db: Session = Depends(get_db)
):
    from backend.src.middleware.auth import authenticate_user
    user = authenticate_user(db, credentials["email"], credentials["password"])
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    # Generate JWT token here - simplified
    return {"access_token": f"token_for_{user.email}", "token_type": "bearer"}

@router.get("/complaints/", response_model=List[ComplaintResponse])
async def get_complaints(
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
    require_role: bool = Depends(lambda: require_role(current_user["role"], ["admin", "manager"]))
):
    complaint_service = ComplaintService(db)
    complaints = complaint_service.db.query(Complaint).offset(skip).limit(limit).all()
    return complaints

@router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}