from datetime import timedelta
from typing import Annotated, Optional

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from fastapi.security import OAuth2PasswordRequestForm

from backend.config import ACCESS_TOKEN_EXPIRE_MINUTES, REFRESH_TOKEN_EXPIRE_DAYS
from backend.controllers.auth import authenticate
from backend.dependencies import SessionDep
from backend.models.auth import AccessToken
from backend.models.util import Message
from backend.util.security import create_auth_token, verify_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AccessToken)
def login(
    response: Response,
    session: SessionDep,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
):
    user = authenticate(
        session=session, email=form_data.username, password=form_data.password
    )

    if not user:
        raise HTTPException(status_code=400, detail="Incorrect username or password.")

    access_token = create_auth_token(
        str(user.id), timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    refresh_token = create_auth_token(
        str(user.id), timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    )

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
def logout(
    response: Response,
    refresh_token: Optional[str] = Cookie(None, alias="refresh_token"),
):
    # TODO: No explicit token blacklist

    if not refresh_token:
        return Message(message="Already logged out.")

    response.delete_cookie(key="refresh_token")

    return Message(message="Logged out successfully.")


@router.post("/refresh", response_model=AccessToken)
def refresh_access_token(request: Request):
    # TODO: No "remember me" option

    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(status_code=401, detail="Invalid credentials.")

    token_data = verify_token(refresh_token)

    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid credentials.")

    new_access_token = create_auth_token(
        str(token_data.sub), timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return {"access_token": new_access_token, "token_type": "bearer"}
