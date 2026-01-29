from sqlmodel import select, Session

from backend.models.user import User


def set_hardcore_mode(*, session: Session, user: User, value: bool):
    statement = select(User).where(User.id == user.id)
    session_user = session.exec(statement).first()

    if not session_user:
        raise ValueError("User not found.")

    session_user.hardcore_mode = value
    session.add(session_user)
    session.commit()

    session.refresh(session_user)
