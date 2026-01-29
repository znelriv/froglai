import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import AudioPlaybackProcessorPath from "@/assets/worklet/AudioPlaybackProcessor?worker&url";
import RawAudioExtractorProcessorPath from "@/assets/worklet/RawAudioExtractorProcessor?worker&url";

interface AudioContextProviderProps {
	children?: React.ReactNode;
}

interface AudioContextProviderState {
	ctx: AudioContext | null;
	started: boolean;
	resume: () => Promise<void>;
}

const AudioContextContext = createContext<AudioContextProviderState>({
	ctx: null,
	started: false,
	resume: async () => {},
});

function AudioContextProvider({ children }: AudioContextProviderProps) {
	const audioCtxRef = useRef(new AudioContext());
	const hasLoadedWorkletsRef = useRef(false);

	const [started, setStarted] = useState(false);

	useEffect(() => {
		const audioCtx = audioCtxRef.current;
		audioCtx.suspend(); // Avoid race conditions with loading worklet modules

		const handleStateChange = () => {
			setStarted(audioCtx.state === "running");
		};

		audioCtx.addEventListener("statechange", handleStateChange);
		return () => audioCtx.removeEventListener("statechange", handleStateChange);
	}, []);

	const resume = useCallback(async () => {
		if (started) return;

		if (!hasLoadedWorkletsRef.current) {
			const audioCtx = audioCtxRef.current;

			await Promise.all([
				audioCtx.audioWorklet.addModule(RawAudioExtractorProcessorPath),
				audioCtx.audioWorklet.addModule(AudioPlaybackProcessorPath),
			]);
			hasLoadedWorkletsRef.current = true;
		}

		await audioCtxRef.current.resume();
	}, [started]);

	return (
		<AudioContextContext value={{ ctx: audioCtxRef.current, started, resume }}>
			{children}
		</AudioContextContext>
	);
}

function useAudioContext() {
	const context = useContext(AudioContextContext);

	if (!context) {
		throw new Error(
			"useAudioContext must be used within an AudioContextProvider",
		);
	}

	return context;
}

export { AudioContextProvider, useAudioContext };
