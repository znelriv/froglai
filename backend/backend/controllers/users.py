from sqlmodel import select, Session

from backend.models.user import User, UserCreate
from backend.util.security import hash_password


def create_user(*, session: Session, user_info: UserCreate):
    db_user = User.model_validate(
        user_info, update={"hashed_password": hash_password(user_info.password)}
    )

    session.add(db_user)
    session.commit()
    session.refresh(db_user)

    return db_user


def delete_user(*, session: Session, user: User):
    session.delete(user)
    session.commit()


def get_user_by_email(*, session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    session_user = session.exec(statement).first()

    return session_user
