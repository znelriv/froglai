const BUFFER_SIZE = 128 * 32768; // Ring buffer size in samples

export interface PushSamplesMessage {
	name: "push_samples";
	samples: ArrayBuffer;
}

export interface SetPlaybackMessage {
	name: "set_playback";
	value: boolean;
}

export type AudioPlaybackProcessorIncomingMessage =
	| PushSamplesMessage
	| SetPlaybackMessage;

export interface FrameCountMessage {
	name: "frame_count";
	frameCount: number;
}

export interface HasSamplesMessage {
	name: "has_samples";
	value: boolean;
}

export type AudioPlaybackProcessorOutgoingMessage =
	| FrameCountMessage
	| HasSamplesMessage;

/**
 * Assume mono audio input/output.
 */
class AudioPlaybackProcessor extends AudioWorkletProcessor {
	private _startPlayback: boolean;

	private _buffer: Float32Array;
	private _writeIndex: number;
	private _readIndex: number;
	private _frameCount: number;

	constructor() {
		super();

		this._startPlayback = false;

		this._buffer = new Float32Array(BUFFER_SIZE);
		this._writeIndex = 0;
		this._readIndex = 0;
		this._frameCount = 0;

		this.port.onmessage = this._handlePortOnMessage;
	}

	private get _availableSamples(): number {
		if (this._writeIndex >= this._readIndex) {
			return this._writeIndex - this._readIndex;
		}

		return BUFFER_SIZE - this._readIndex + this._writeIndex;
	}

	private _handlePortOnMessage = (
		event: MessageEvent<AudioPlaybackProcessorIncomingMessage>,
	) => {
		const data = event.data;

		switch (data.name) {
			case "push_samples":
				this._pushSamples(new Float32Array(data.samples));
				break;

			case "set_playback":
				this._startPlayback = data.value;
				if (!this._startPlayback) this._reset();
				break;
		}
	};

	private _postMessage(message: AudioPlaybackProcessorOutgoingMessage) {
		this.port.postMessage(message);
	}

	private _pushSamples(samples: Float32Array) {
		for (let i = 0; i < samples.length; i++) {
			this._buffer[this._writeIndex] = samples[i];
			this._writeIndex = (this._writeIndex + 1) % BUFFER_SIZE;
		}

		this._postMessage({
			name: "has_samples",
			value: this._availableSamples > 0,
		});
	}

	private _reset() {
		this._writeIndex = 0;
		this._readIndex = 0;
		this._frameCount = 0;
	}

	process(_inputs: Float32Array[][], outputs: Float32Array[][]) {
		if (!this._startPlayback) return true;

		const output = outputs[0];
		if (!output || output.length === 0) return true;

		const left = output[0];
		const right = output[1] || left;

		const framesToProcess = Math.min(left.length, this._availableSamples);

		for (let i = 0; i < framesToProcess; i++) {
			const sample = this._buffer[this._readIndex];
			left[i] = sample;
			right[i] = sample;
			this._readIndex = (this._readIndex + 1) % BUFFER_SIZE;
		}

		// Fill remaining with silence
		for (let i = framesToProcess; i < left.length; i++) {
			left[i] = 0;
			right[i] = 0;
		}

		if (framesToProcess > 0) {
			this._frameCount += framesToProcess;
			this._postMessage({ name: "frame_count", frameCount: this._frameCount });
		}

		this._postMessage({
			name: "has_samples",
			value: this._availableSamples > 0,
		});

		return true;
	}
}

registerProcessor("audio-playback-processor", AudioPlaybackProcessor);
