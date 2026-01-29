from typing_extensions import Annotated
from fastapi import (
    APIRouter,
    Depends,
    Query,
    WebSocket,
    WebSocketDisconnect,
    WebSocketException,
    status,
)

from backend import config
from backend.chat.froglee_llm import FrogleeLLM
from backend.chat.session import ChatSession
from backend.chat.session_maker import ChatSessionMaker
from backend.chat.speech_to_text import SpeechToText
from backend.chat.text_to_speech import TextToSpeech
from backend.chat.translator import Translator
from backend.controllers.chat import set_hardcore_mode
from backend.dependencies import SessionDep
from backend.models.chat import (
    ProcessInputAudioCommand,
    ResponseDoneMessage,
    ResponseSubtitleMessage,
    SetHardcoreModeCommand,
    WSClientMessage,
)
from backend.models.user import User
from backend.util.logger import logger
from backend.util.security import verify_token

router = APIRouter(prefix="/chat", tags=["chat"])

_session_maker = ChatSessionMaker(
    speech_to_text=SpeechToText(),
    froglee_llm=FrogleeLLM(),
    translator=Translator(),
    text_to_speech=TextToSpeech(sample_rate=config.SAMPLE_RATE),
)


def _get_current_user(
    session: SessionDep, access_token: Annotated[str | None, Query()] = None
):
    if not access_token:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)

    token_data = verify_token(access_token)

    if not token_data:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)

    user = session.get(User, token_data.sub)

    if not user:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)

    return user


@router.websocket("/")
async def handle_websocket(
    ws: WebSocket,
    user: Annotated[User, Depends(_get_current_user)],
    db_session: SessionDep,
):
    await ws.accept()

    session = _session_maker.create_session(user)

    try:
        while True:
            msg = await ws.receive()

            if "bytes" in msg:
                session.push_input_audio_chunk(msg["bytes"])

            elif "text" in msg:
                command = WSClientMessage.validate_json(msg["text"])

                logger.debug(f"Received ws command: {command}")

                match command:
                    case ProcessInputAudioCommand():
                        await _process_audio_input(ws, session)
                    case SetHardcoreModeCommand(value=value):
                        set_hardcore_mode(session=db_session, user=user, value=value)

    except WebSocketDisconnect:
        pass


async def _process_audio_input(ws: WebSocket, session: ChatSession):
    async for item in session.process_input_audio():
        match item:
            case ChatSession.AudioChunk(data=data):
                await ws.send_bytes(data)
            case ChatSession.Subtitle(text=text, frame=frame):
                await ws.send_text(
                    ResponseSubtitleMessage(text=text, frame=frame).model_dump_json()
                )
            case ChatSession.ResponseDone(total_frames=total):
                await ws.send_text(
                    ResponseDoneMessage(total_frames=total).model_dump_json()
                )
