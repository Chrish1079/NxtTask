import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key")
    _default_db = "sqlite:///" + str(Path(__file__).resolve().parent / "taskflow.db")
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL") or _default_db
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-dev-secret")
    JWT_ACCESS_TOKEN_EXPIRES = 60 * 60 * 24  # 24 hours
    HUGGINGFACE_API_KEY = os.environ.get("HUGGINGFACE_API_KEY", "")

