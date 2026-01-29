import type {
	AudioPlaybackProcessorIncomingMessage,
	AudioPlaybackProcessorOutgoingMessage,
} from "../assets/worklet/AudioPlaybackProcessor";

export class AudioPlaybackNode extends window.AudioWorkletNode {
	private _currentFrame: number;
	private _hasSamples: boolean;

	constructor(ctx: AudioContext) {
		super(ctx, "audio-playback-processor");

		this._currentFrame = 0;
		this._hasSamples = false;

		this.port.onmessage = this._handlePortOnMessage;
	}

	get currentFrame() {
		return this._currentFrame;
	}

	get hasSamples() {
		return this._hasSamples;
	}

	private _handlePortOnMessage = (
		event: MessageEvent<AudioPlaybackProcessorOutgoingMessage>,
	) => {
		const data = event.data;

		switch (data.name) {
			case "frame_count":
				this._currentFrame = data.frameCount;
				break;

			case "has_samples":
				this._hasSamples = data.value;
				break;
		}
	};

	private _postMessage(message: AudioPlaybackProcessorIncomingMessage) {
		this.port.postMessage(message);
	}

	pushSamples(samples: ArrayBuffer) {
		this._postMessage({ name: "push_samples", samples });
	}

	startPlayback() {
		this._postMessage({ name: "set_playback", value: true });
	}

	stopPlayback() {
		this._postMessage({ name: "set_playback", value: false });
	}
}
