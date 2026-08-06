import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 1440
    MODEL_NAME: str = "distilbert-base-uncased"
    CHROMA_DB_PATH: str = "/app/chroma_db"
    MLFLOW_TRACKING_DIR: str = "/app/mlruns"

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()