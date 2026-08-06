"""IntelliResolve Backend Package

Enterprise-grade AI platform for customer complaint analysis and resolution.
"""

from .config.settings import settings
from .database.session import get_db, engine
from .database.models import Base
from .main import app

__all__ = [
    "settings",
    "get_db",
    "engine",
    "Base",
    "app"
]