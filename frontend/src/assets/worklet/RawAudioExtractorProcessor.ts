export class RawAudioExtractorProcessor extends AudioWorkletProcessor {
	process(inputs: Float32Array[][]) {
		const input = inputs[0]?.[0];

		if (input && input.length > 0) {
			this.port.postMessage(input.buffer);
		}

		return true;
	}
}

registerProcessor("raw-audio-extractor-processor", RawAudioExtractorProcessor);
