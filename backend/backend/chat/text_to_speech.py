from io import BytesIO

import numpy as np
from gtts import gTTS
from pydub import AudioSegment


class TextToSpeech:
    def __init__(self, sample_rate: int):
        self._sample_rate = sample_rate

    def synthesize(self, statement: str):
        tts = gTTS(statement, lang="zh-CN")

        with BytesIO() as f:
            tts.write_to_fp(f)
            f.seek(0)

            audio = AudioSegment.from_file(f).set_frame_rate(self._sample_rate)
            samples = audio.get_array_of_samples()

            # Convert to float32 representation
            normalized = np.array(samples).astype(np.float32) / 32768
            return normalized.tobytes()
