from pydantic_ai import Agent

from backend.config import TRANSLATOR_MODEL

MODEL = TRANSLATOR_MODEL

SYSTEM_PROMPT = """\
You are a Mandarin-English translator. Given a dialogue line in Mandarin,
output only its English translation.

Note:
- If you receive "呱呱", translate it as "Ribbit ribbit".
- Don't force the translation of names or specific terms.
- Don't add extra context to the translation. Pick the closest approximation if
multiple interpretations are available.
- Always write the translation in sentence case.
"""


class Translator:
    def __init__(self):
        self._agent = Agent(MODEL, instructions=SYSTEM_PROMPT)

    async def translate_to_en(self, text: str):
        result = await self._agent.run(text)
        return result.output
