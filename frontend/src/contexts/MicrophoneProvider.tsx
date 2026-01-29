import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";

interface MicrophoneProviderProps {
	children?: React.ReactNode;
}

interface MicrophoneProviderState {
	hasPermission: boolean;
	stream: MediaStream | null;
	startStream: () => Promise<void>;
}

const SAMPLE_RATE: number = import.meta.env.VITE_SAMPLE_RATE || 44100;

const MicrophoneContext = createContext<MicrophoneProviderState>({
	hasPermission: false,
	stream: null,
	startStream: async () => {},
});

function MicrophoneProvider({ children }: MicrophoneProviderProps) {
	const instanceCountRef = useRef(0);

	const [hasPermission, setHasPermission] = useState(false);
	const [stream, setStream] = useState<MediaStream | null>(null);

	useEffect(() => {
		const checkPermission = async () => {
			const status = await navigator.permissions.query({
				name: "microphone",
			});

			setHasPermission(status.state === "granted");
		};

		instanceCountRef.current++;
		checkPermission();

		return () => {
			instanceCountRef.current--;

			if (instanceCountRef.current === 0 && stream) {
				stream.getTracks().forEach((track) => track.stop());
				setStream(null);
				setHasPermission(false);
			}
		};
	}, [stream]);

	const startStream = useCallback(async () => {
		if (stream) return;

		try {
			const micStream = await navigator.mediaDevices.getUserMedia({
				audio: {
					sampleRate: SAMPLE_RATE,
					echoCancellation: false, // Causes lots of distortion, at least for my laptop
					noiseSuppression: true,
					autoGainControl: true,
				},
			});

			setStream(micStream);
			setHasPermission(true);
		} catch {
			setHasPermission(false);
		}
	}, [stream]);

	return (
		<MicrophoneContext value={{ hasPermission, stream, startStream }}>
			{children}
		</MicrophoneContext>
	);
}

function useMicrophone() {
	const context = useContext(MicrophoneContext);

	if (!context) {
		throw new Error("useMicrophone must be used within a MicrophoneProvider");
	}

	return context;
}

export { MicrophoneProvider, useMicrophone };
