from io import BytesIO

# from pydantic_ai import Agent, BinaryContent
from groq import Groq

# Pydantic AI won't work with Groq here for some reason...
# MODEL = "groq:whisper-large-v3-turbo"

SYSTEM_PROMPT = """\
Replace 'Frogly' with 'FrogLee' in the transcription.
"""


class SpeechToText:
    def __init__(self):
        # self._agent = Agent(model=MODEL)
        self._agent = Groq()

    async def transcribe(self, audio_file: BytesIO) -> str:
        result = self._agent.audio.transcriptions.create(
            file=("input_audio.wav", audio_file),
            model="whisper-large-v3-turbo",
            response_format="text",
            prompt=SYSTEM_PROMPT,
        )

        return result  # type: ignore

        # result = await self._agent.run(
        #     [
        #         BinaryContent(data=audio_bytes, media_type="audio/wav"),
        #     ]
        # )
        # return result.output
