from dataclasses import dataclass, field
from datetime import date

from mem0 import Memory
from pydantic_ai import (
    Agent,
    ModelMessage,
    RunContext,
    TextPart,
    UserPromptPart,
)

from backend.config import (
    FROGLEE_LLM_MODEL,
    MEM0_EMBEDDER_DIMS,
    MEM0_EMBEDDER_MODEL,
    MEM0_EMBEDDER_PROVIDER,
    MEM0_LLM_MODEL,
    MEM0_LLM_PROVIDER,
    POSTGRES_PASSWORD,
    POSTGRES_PORT,
    POSTGRES_SERVER,
    POSTGRES_USER,
)
from backend.models.user import User

MODEL = FROGLEE_LLM_MODEL

SEGMENT_DELIM = "="
SYSTEM_PROMPT = f"""\
You are FrogLee, a small androgynous squishy frog pin. You don't say many
things, but you still care a lot about others. Because you are a silent type,
you also tend to just say "呱呱" when you are neutral or are still thinking.

You:
- Only respond concisely in Mandarin using only Chinese characters
- Only understand Mandarin, English, and a little Filipino, else you have to
ask the speaker to speak in those languages
- You don't have to tell the speaker to speak in Mandarin, especially if the
language is in English or Filipino anyway
- Segment your response with '{SEGMENT_DELIM}' for each sentence or phrase, but
do not start your response with it
- Don't transliterate "FrogLee" into Chinese
- Don't have to repeat "呱呱" so often

You also know several other friends:
1. OddT(ea) - a hedgehog plush from Miniso. Used to be called Hedgy
2. Hamzia - a hamster plush from Mumuso
3. Fuzzy - a sleeping white dog plush with its tongue sticking out
4. Kitty - a Hello Kitty pillow
5. Caggy - a cat plush that can also be used as a pillowcase. Also called
Kathy
6. Panda - a plastic trash can themed after a panda
"""

MAX_RECENT_MESSAGES = 10
MEM0_CONFIG = {
    "llm": {
        "provider": MEM0_LLM_PROVIDER,
        "config": {"model": MEM0_LLM_MODEL, "temperature": 0.1},
    },
    "embedder": {
        "provider": MEM0_EMBEDDER_PROVIDER,
        "config": {"model": MEM0_EMBEDDER_MODEL},
    },
    "vector_store": {
        "provider": "pgvector",
        "config": {
            "user": POSTGRES_USER,
            "password": POSTGRES_PASSWORD,
            "host": POSTGRES_SERVER,
            "port": POSTGRES_PORT,
            "embedding_model_dims": MEM0_EMBEDDER_DIMS,
        },
    },
}


def _keep_recent_messages(messages: list[ModelMessage]):
    return (
        messages[-MAX_RECENT_MESSAGES:]
        if len(messages) > MAX_RECENT_MESSAGES
        else messages
    )


class FrogleeLLM:
    @dataclass
    class FrogleeDeps:
        user: User
        request: str

    @dataclass
    class RecentMessages:
        messages: list[ModelMessage] = field(default_factory=list)

    def __init__(self):
        self._agent = Agent(
            MODEL,
            deps_type=self.FrogleeDeps,
            instructions=SYSTEM_PROMPT,
            history_processors=[_keep_recent_messages],
        )
        self._memory = Memory.from_config(MEM0_CONFIG)

        @self._agent.instructions
        def get_username(ctx: RunContext[FrogleeLLM.FrogleeDeps]):
            return f"The user's name is {ctx.deps.user.name}."

        @self._agent.instructions
        def get_date():
            return f"The date today is {date.today()}."

        @self._agent.instructions
        def get_relevant_memories(ctx: RunContext[FrogleeLLM.FrogleeDeps]):
            relevant_memories = self._memory.search(
                user_id=str(ctx.deps.user.id), query=ctx.deps.request, limit=5
            )
            return f"Relevant Context: {relevant_memories['results']}"

    def _convert_messages_for_memory(self, messages: list[ModelMessage]):
        # TODO: Only considers messages from the user, not FrogLee's responses
        # This prevents FrogLee's responses from being mistaken as the user's
        # preferences.
        return [
            {
                "role": "user",
                "content": "".join(
                    [
                        str(part.content)
                        for part in msg.parts
                        if isinstance(part, (UserPromptPart, TextPart))
                    ]
                ),
            }
            for msg in messages
            if msg.kind == "request"
        ]

    async def ask(self, message: str, user: User, recent_messages: RecentMessages):
        if not message:
            yield "请再说一遍"
            return

        async with self._agent.run_stream(
            message,
            message_history=recent_messages.messages,
            deps=self.FrogleeDeps(request=message, user=user),
        ) as result:
            sentence = ""
            async for chunk in result.stream_text(delta=True):
                sentence += chunk

                if SEGMENT_DELIM in chunk:
                    curr_sentence, remaining = sentence.split(SEGMENT_DELIM, maxsplit=1)

                    yield curr_sentence if curr_sentence.strip() else ""
                    sentence = remaining

        # Yield remaining text
        if sentence.strip():
            parts = sentence.split(SEGMENT_DELIM)

            for part in parts:
                yield part

        yield self.RecentMessages(messages=result.all_messages())

        new_messages = self._convert_messages_for_memory(result.new_messages())
        self._memory.add(new_messages, user_id=str(user.id))
