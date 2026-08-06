from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Import all models here
from backend.app.models.complaint import Complaint  # noqa: E402,F401