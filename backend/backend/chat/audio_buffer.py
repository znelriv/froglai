from io import BytesIO
import struct

# TODO: Make as environment variables
INPUT_CHANNELS = 1
INPUT_SAMPLE_RATE = 48000


class AudioBuffer:
    """In-memory store for input audio data. Stores audio as a WAV file."""

    def __init__(self):
        self._samples = BytesIO()
        self._data_length = 0

        self._write_wav_header()

    def __len__(self):
        return self._data_length

    def _write_wav_header(self):
        # https://stackoverflow.com/questions/15576798/create-32bit-float-wav-file-in-python

        # yapf: disable
        header_chunk = struct.pack('<ccccIccccccccIHHIIHH',
            b'R', b'I', b'F', b'F',
            0,                                                # header size (temporarily 0)
            b'W', b'A', b'V', b'E', b'f', b'm', b't', b' ',
            0x10,                                             # size of 'fmt ' header
            3,                                                # format 3 = floating-point PCM
            INPUT_CHANNELS,                                   # channels
            INPUT_SAMPLE_RATE,                                # samples / second
            INPUT_SAMPLE_RATE * 4,                            # bytes / second
            4,                                                # block alignments
            32)
        self._samples.write(header_chunk)
        # yapf: enable

        data_chunk = struct.pack("<ccccI", b"d", b"a", b"t", b"a", 0)
        self._samples.write(data_chunk)

    def append(self, chunk: bytes):
        self._samples.write(chunk)
        self._data_length += len(chunk)

    def get_wav_file(self):
        length = self._data_length + 0x2C - 8

        self._samples.seek(4)
        self._samples.write(struct.pack("<I", length))

        self._samples.seek(40)
        self._samples.write(struct.pack("<I", length))

        self._samples.seek(0)
        return self._samples

    def reset(self):
        self._samples = BytesIO()
        self._data_length = 0

        self._write_wav_header()
