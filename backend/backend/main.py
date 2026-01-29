import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

import backend.config as config
from backend.database import init_database
from backend.routes import auth, chat, users
from backend.util.logger import logger


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database()
    yield


if config.DEBUG_LOGGING:
    logger.setLevel(logging.DEBUG)

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(chat.router)
