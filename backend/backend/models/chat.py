from pydantic import BaseModel, Field, TypeAdapter
from typing import Annotated, Literal, Union

# Messages from client


class ProcessInputAudioCommand(BaseModel):
    name: Literal["process_input_audio"]


class SetHardcoreModeCommand(BaseModel):
    name: Literal["set_hardcore_mode"]
    value: bool


WSClientMessage = TypeAdapter(
    Annotated[
        Union[ProcessInputAudioCommand, SetHardcoreModeCommand],
        Field(discriminator="name"),
    ]
)


# Messages to send to client


class ResponseSubtitleMessage(BaseModel):
    name: Literal["response_subtitle"] = "response_subtitle"
    text: str
    frame: int


class ResponseDoneMessage(BaseModel):
    name: Literal["response_done"] = "response_done"
    total_frames: int
