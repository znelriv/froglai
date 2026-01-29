import os
import secrets

from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env")
load_dotenv(dotenv_path="../.env.local")
load_dotenv(dotenv_path="./.env")
load_dotenv(dotenv_path="./.env.local")


# Backend Config

BACKEND_PORT = int(os.getenv("BACKEND_PORT", "4000"))
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS", "https://localhost:3000,wss://localhost:3000"
).split(",")

ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15"))
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", secrets.token_urlsafe(128))

POSTGRES_SERVER = os.getenv("POSTGRES_SERVER", "localhost")
POSTGRES_PORT = int(os.getenv("POSTGRES_PORT", "5432"))
POSTGRES_DB = os.getenv("POSTGRES_DB", "froglai_db")
POSTGRES_USER = os.getenv("POSTGRES_USER", "postgres_test")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "postgres_test")

FROGLEE_LLM_MODEL = os.getenv("FROGLEE_LLM_MODEL", "groq:llama-3.3-70b-versatile")
TRANSLATOR_MODEL = os.getenv("TRANSLATOR_MODEL", "groq:llama-3.1-8b-instant")
MEM0_LLM_PROVIDER = os.getenv("MEM0_LLM_MODEL", "groq:llama-3.1-8b-instant").split(":")[
    0
]
MEM0_LLM_MODEL = os.getenv("MEM0_LLM_MODEL", "groq:llama-3.1-8b-instant").split(":")[1]
MEM0_EMBEDDER_PROVIDER = os.getenv(
    "MEM0_EMBEDDER_MODEL", "huggingface:multi-qa-MiniLM-L6-cos-v1"
).split(":")[0]
MEM0_EMBEDDER_MODEL = os.getenv(
    "MEM0_EMBEDDER_MODEL", "huggingface:multi-qa-MiniLM-L6-cos-v1"
).split(":")[1]
MEM0_EMBEDDER_DIMS = int(os.getenv("MEM0_EMBEDDER_DIMS", "384"))

# Shared Config

DEBUG_LOGGING = os.getenv("DEBUG_LOGGING", "false").lower() == "true"
SAMPLE_RATE = int(os.getenv("SAMPLE_RATE", "44100"))
