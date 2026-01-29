import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioContext } from "@/contexts/AudioContextProvider";
import { AudioPlaybackNode } from "@/util/AudioPlaybackNode";
import useAnimationFrame from "./util/useAnimationFrame";

interface Subtitle {
	text: string;
	frame: number;
}

function useResponsePlayer() {
	const initDoneRef = useRef(false);

	const [currentSubtitle, setCurrentSubtitle] = useState("");
	const [isTalking, setIsTalking] = useState(false);

	const playbackNodeRef = useRef<AudioPlaybackNode | null>(null);
	const subtitleQueueRef = useRef<Subtitle[]>([]);
	const totalExpectedFramesRef = useRef<number | null>(null);

	const audioCtx = useAudioContext();

	const initAudioNodes = useCallback(async () => {
		if (!audioCtx.ctx) return;

		playbackNodeRef.current = new AudioPlaybackNode(audioCtx.ctx);
		playbackNodeRef.current.connect(audioCtx.ctx.destination);
	}, [audioCtx.ctx]);

	useEffect(() => {
		if (!audioCtx.started || initDoneRef.current) return;
		initDoneRef.current = true;

		initAudioNodes();

		return () => {
			playbackNodeRef.current?.disconnect();
			playbackNodeRef.current = null;
		};
	}, [audioCtx.started, initAudioNodes]);

	const reset = useCallback(() => {
		const playbackNode = playbackNodeRef.current;
		playbackNode?.stopPlayback();

		subtitleQueueRef.current = [];
		totalExpectedFramesRef.current = null;

		setIsTalking(false);
		setCurrentSubtitle("");
	}, []);

	useAnimationFrame(() => {
		const subtitleQueue = subtitleQueueRef.current;
		const playbackNode = playbackNodeRef.current;

		if (!subtitleQueue || !playbackNode) return;

		if (!isTalking) {
			if (subtitleQueue.length > 0 && playbackNode.hasSamples) {
				setIsTalking(true);
				playbackNode.startPlayback();
			} else {
				return;
			}
		}

		while (
			subtitleQueue.length > 0 &&
			playbackNode.currentFrame >= subtitleQueue[0].frame
		) {
			const subtitle = subtitleQueue.shift();
			if (subtitle) setCurrentSubtitle(subtitle.text);
		}

		const totalExpectedFrames = totalExpectedFramesRef.current;
		if (
			totalExpectedFrames !== null &&
			playbackNode.currentFrame >= totalExpectedFrames
		) {
			reset();
		}
	});

	const pushAudio = (chunk: ArrayBuffer) => {
		const playbackNode = playbackNodeRef.current;
		playbackNode?.pushSamples(chunk);
	};

	const pushSubtitle = (text: string, frame: number) => {
		const subtitleQueue = subtitleQueueRef.current;
		subtitleQueue.push({ text, frame });
	};

	const signalResponseDone = (totalFrames: number) => {
		totalExpectedFramesRef.current = totalFrames;
	};

	return {
		currentSubtitle,
		isTalking,
		pushAudio,
		pushSubtitle,
		signalResponseDone,
		reset,
	};
}

export default useResponsePlayer;
