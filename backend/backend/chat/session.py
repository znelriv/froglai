from dataclasses import dataclass

from backend.chat.audio_buffer import AudioBuffer
from backend.chat.froglee_llm import FrogleeLLM
from backend.chat.speech_to_text import SpeechToText
from backend.chat.text_to_speech import TextToSpeech
from backend.chat.translator import Translator
from backend.models.user import User
from backend.util.logger import logger


class ChatSession:
    @dataclass
    class AudioChunk:
        data: bytes

    @dataclass
    class Subtitle:
        text: str
        frame: int

    @dataclass
    class ResponseDone:
        total_frames: int

    def __init__(
        self,
        *,
        user: User,
        speech_to_text: SpeechToText,
        froglee_llm: FrogleeLLM,
        translator: Translator,
        text_to_speech: TextToSpeech,
    ):
        self._user = user
        self._recent_messages: FrogleeLLM.RecentMessages = FrogleeLLM.RecentMessages()

        self._audio_buffer = AudioBuffer()

        self._speech_to_text = speech_to_text
        self._llm = froglee_llm
        self._translator = translator
        self._text_to_speech = text_to_speech

    def push_input_audio_chunk(self, chunk: bytes):
        self._audio_buffer.append(chunk)

    async def process_input_audio(self):
        logger.debug(f"Input Audio File: {len(self._audio_buffer)} bytes")

        input_msg = await self._speech_to_text.transcribe(
            self._audio_buffer.get_wav_file()
        )
        self._audio_buffer.reset()

        logger.debug(f"Input Audio Transcription: {input_msg}")

        frame_count = 0
        async for output in self._llm.ask(input_msg, self._user, self._recent_messages):
            if isinstance(output, FrogleeLLM.RecentMessages):
                self._recent_messages = output
                continue

            sentence: str = output

            logger.debug(f"Response Line: {sentence}")

            # Handle cases where response segments are somehow blank
            if not sentence:
                continue

            audio_samples = self._text_to_speech.synthesize(sentence)
            yield self.AudioChunk(data=audio_samples)

            logger.debug(f"Response Audio Chunk: {len(audio_samples)} samples")

            subtitle = (
                sentence
                if self._user.hardcore_mode
                else await self._translator.translate_to_en(sentence)
            )
            yield self.Subtitle(text=subtitle, frame=frame_count)

            logger.debug(f"Response Subtitle: {subtitle}")

            frame_count += len(audio_samples) // 4

        yield self.ResponseDone(total_frames=frame_count)
