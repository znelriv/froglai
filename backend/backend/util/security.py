from uuid import UUID

import bcrypt
from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError
from pydantic import BaseModel, ValidationError

from backend.config import JWT_SECRET_KEY

JWT_ALGORITHM = "HS256"


class TokenData(BaseModel):
    sub: UUID
    exp: datetime


def create_auth_token(subject: str, expires_delta: timedelta):
    expire = datetime.now(timezone.utc) + expires_delta

    to_encode = {"sub": subject, "exp": expire}
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)

    return encoded_jwt


def hash_password(password: str):
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())


def verify_password(plain_password: str, hashed_password: bytes):
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password)


def verify_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        return TokenData(**payload)

    except (InvalidTokenError, ValidationError):
        return None
