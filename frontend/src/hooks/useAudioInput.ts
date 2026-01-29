import { useCallback, useEffect, useRef } from "react";
import { useAudioContext } from "@/contexts/AudioContextProvider";
import { useMicrophone } from "@/contexts/MicrophoneProvider";

interface UseAudioInputOptions {
	onAudioChunkReceive?: (chunk: ArrayBuffer) => void;
	onRecordingPause?: () => void;
}

interface UseAudioInputReturn {
	startRecording: () => void;
	pauseRecording: () => void;
}

export default function useAudioInput({
	onAudioChunkReceive,
	onRecordingPause,
}: UseAudioInputOptions): UseAudioInputReturn {
	const initDoneRef = useRef(false);
	const isRecordingRef = useRef(false);

	const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
	const rawAudioExtractorNodeRef = useRef<AudioWorkletNode | null>(null);

	const audioCtx = useAudioContext();
	const microphone = useMicrophone();

	const initAudioNodes = useCallback(async () => {
		if (!microphone.stream || !audioCtx.ctx) return;

		const emitReceivedAudioChunk = (e: MessageEvent<ArrayBuffer>) => {
			if (!isRecordingRef.current) return;

			const data = e.data;
			onAudioChunkReceive?.(data);
		};

		rawAudioExtractorNodeRef.current = new AudioWorkletNode(
			audioCtx.ctx,
			"raw-audio-extractor-processor",
		);
		rawAudioExtractorNodeRef.current.port.onmessage = emitReceivedAudioChunk;
		rawAudioExtractorNodeRef.current.connect(audioCtx.ctx.destination);

		sourceNodeRef.current = audioCtx.ctx.createMediaStreamSource(
			microphone.stream,
		);
		sourceNodeRef.current.connect(rawAudioExtractorNodeRef.current);
	}, [audioCtx.ctx, microphone.stream, onAudioChunkReceive]);

	useEffect(() => {
		if (!audioCtx.started || !microphone.stream || initDoneRef.current) return;
		initDoneRef.current = true;

		initAudioNodes();
	}, [initAudioNodes, audioCtx.started, microphone.stream]);

	const startRecording = useCallback(() => {
		isRecordingRef.current = true;
	}, []);

	const pauseRecording = useCallback(() => {
		isRecordingRef.current = false;
		onRecordingPause?.();
	}, [onRecordingPause]);

	return {
		startRecording,
		pauseRecording,
	};
}
