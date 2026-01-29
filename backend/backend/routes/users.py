from fastapi import APIRouter, HTTPException

from backend.controllers.users import (
    create_user as create_new_user,
    delete_user as delete_existing_user,
    get_user_by_email,
)
from backend.dependencies import CurrentUser, SessionDep
from backend.models.user import UserCreate, UserPublic
from backend.models.util import Message

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/", response_model=UserPublic)
def create_user(session: SessionDep, user_info: UserCreate):
    if get_user_by_email(session=session, email=user_info.email):
        raise HTTPException(
            status_code=400,
            detail="Email is already used.",
        )

    return create_new_user(session=session, user_info=user_info)


@router.delete("/")
def delete_user(session: SessionDep, current_user: CurrentUser):
    delete_existing_user(session=session, user=current_user)

    return Message(message="User deleted successfully.")


@router.get("/", response_model=UserPublic)
def get_current_user(current_user: CurrentUser):
    return current_user
