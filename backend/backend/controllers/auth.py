from sqlmodel import Session

from backend.controllers.users import get_user_by_email
from backend.util.security import verify_password


def authenticate(*, session: Session, email: str, password: str):
    db_user = get_user_by_email(session=session, email=email)

    if not db_user:
        return None

    if not verify_password(password, db_user.hashed_password):
        return None

    return db_user
