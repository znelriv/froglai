import uuid

from pydantic import EmailStr
from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    name: str = Field(min_length=3, max_length=40)
    hashed_password: bytes
    hardcore_mode: bool = Field(default=False)


class UserCreate(SQLModel):
    email: EmailStr = Field(max_length=255)
    name: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=8, max_length=40)


class UserPublic(SQLModel):
    id: uuid.UUID
    email: EmailStr
    name: str
    hardcore_mode: bool
