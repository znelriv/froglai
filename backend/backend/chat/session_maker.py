from backend.chat.froglee_llm import FrogleeLLM
from backend.chat.session import ChatSession
from backend.chat.speech_to_text import SpeechToText
from backend.chat.text_to_speech import TextToSpeech
from backend.chat.translator import Translator
from backend.models.user import User


class ChatSessionMaker:
    def __init__(
        self,
        *,
        speech_to_text: SpeechToText,
        froglee_llm: FrogleeLLM,
        translator: Translator,
        text_to_speech: TextToSpeech,
    ):
        self._speech_to_text = speech_to_text
        self._froglee_llm = froglee_llm
        self._translator = translator
        self._text_to_speech = text_to_speech

    def create_session(self, user: User):
        return ChatSession(
            user=user,
            speech_to_text=self._speech_to_text,
            froglee_llm=self._froglee_llm,
            translator=self._translator,
            text_to_speech=self._text_to_speech,
        )
