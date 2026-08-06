from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from backend.src.database.models import Complaint, Prediction, User, KnowledgeBase
from backend.src.database.session import get_db
from backend.src.services.exceptions import (
    ValidationError, AuthenticationError, ResourceNotFound,
    AuthorizationError, ApiException
)
from sqlalchemy.exc import IntegrityError

class ComplaintService:
    def __init__(self, db: Session = None):
        self.db = db or SessionLocal()

    def create_complaint(self, user_id: int, text: str, category: Optional[str] = None,
                        images: Optional[List[str]] = None, audio_file: Optional[str] = None) -> Complaint:
        try:
            user = self.db.query(User).get(user_id)
            if not user:
                raise ResourceNotFound("user", user_id)

            complaint = Complaint(
                user_id=user_id,
                text=text,
                category=category,
                images=','.join(images) if images else None,
                audio_file=audio_file
            )
            self.db.add(complaint)
            self.db.commit()
            self.db.refresh(complaint)
            return complaint
        except IntegrityError as e:
            raise ValidationError(f"Database integrity error: {str(e)}")
        except Exception as e:
            raise ApiException(500, f"Unexpected error: {str(e)}")

class PredictionService:
    def __init__(self, db: Session = None):
        self.db = db or SessionLocal()
        self.model_loaded = self._load_model()

    def _load_model(self) -> bool:
        try:
            # Initialize model loading here
            return True
        except:
            return False

    def predict_complaint(self, complaint_id: int) -> Dict[str, Any]:
        complaint = self.db.query(Complaint).filter(Complaint.id == complaint_id).first()
        if not complaint:
            raise ResourceNotFound("complaint", complaint_id)

        # Store prediction
        prediction = Prediction(
            complaint_id=complaint_id,
            summary=self._generate_summary(complaint.text),
            severity=self._determine_severity(complaint.text),
            priority="high" if "urgent" in complaint.text.lower() else "medium",
            confidence_score=0.85  # Placeholder
        )
        self.db.add(prediction)
        self.db.commit()

        return {
            "summary": prediction.summary,
            "severity": prediction.severity,
            "priority": prediction.priority,
            "confidence_score": prediction.confidence_score
        }

    def _generate_summary(self, text: str) -> str:
        return "This is a placeholder summary"

    def _determine_severity(self, text: str) -> str:
        severity_keywords = {
            "high": ["urgent", "emergency", "critical", "immediately", "help", "stop"],
            "medium": ["complaint", "issue", "problem", "error", "slow", "delay"],
            "low": ["feedback", "suggestion", "note"]
        }

        text_lower = text.lower()
        for severity, keywords in severity_keywords.items():
            for keyword in keywords:
                if keyword in text_lower:
                    return severity
        return "low"

class UserService:
    def __init__(self, db: Session = None):
        self.db = db or SessionLocal()

    def authenticate(self, email: str, password: str) -> User:
        user = self.db.query(User).filter(User.email == email).first()
        if not user:
            raise AuthenticationError()
        return user

    def register(self, username: str, email: str, password: str) -> User:
        if self.db.query(User).filter(User.email == email).first():
            raise ValidationError("Email already registered")
        if self.db.query(User).filter(User.username == username).first():
            raise ValidationError("Username already taken")
        user = User(email=email, username=username, hashed_password=password)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def get_user_by_id(self, user_id: int) -> User:
        user = self.db.query(User).get(user_id)
        if not user:
            raise ResourceNotFound("user", user_id)
        return user