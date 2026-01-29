import mitt, { type Emitter } from "mitt";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import type {
	ResponseDoneMessage,
	ResponseSubtitleMessage,
	WSServerMessage,
} from "@/api/chat";
import useAuth from "@/hooks/useAuth";
import useWebsocket, { type MessageData } from "@/hooks/useWebsocket";
import useHandler from "@/hooks/util/useHandler";

interface FroglaiWebsocketProviderProps {
	children?: React.ReactNode;
}

interface FroglaiWebsocketProviderState {
	events: Emitter<{
		response_audio_chunk_receive: ArrayBuffer;
		response_subtitle_receive: ResponseSubtitleMessage;
		response_process_done: ResponseDoneMessage;
		error: string;
	}>;

	connecting: boolean;
	hardcoreMode: boolean;
	isProcessingInputAudio: boolean;

	connect: () => Promise<void>;
	processInputAudio: () => void;
	sendInputAudioChunk: (chunk: ArrayBuffer) => void;
	setHardcoreMode: (value: boolean) => void;
}

interface UseFroglaiWebsocketOptions {
	onResponseAudioChunkReceive?: (chunk: ArrayBuffer) => void;
	onResponseSubtitleReceive?: (subtitle: string, frame: number) => void;
	onResponseProcessDone?: (totalFrames: number) => void;
	onError?: (error: string) => void;
}

const WS_URL = "/api/chat/";

const FroglaiWebsocketContext = createContext<FroglaiWebsocketProviderState>({
	events: mitt(),

	connecting: false,
	hardcoreMode: false,
	isProcessingInputAudio: false,

	connect: () => Promise.resolve(),
	processInputAudio: () => {},
	sendInputAudioChunk: (_chunk: ArrayBuffer) => {},
	setHardcoreMode: (_value: boolean) => {},
});

function FroglaiWebsocketProvider({ children }: FroglaiWebsocketProviderProps) {
	const eventsRef = useRef<FroglaiWebsocketProviderState["events"]>(mitt());

	const { user } = useAuth();

	const [hardcoreMode, setHardcoreModeState] = useState(false);
	const [isProcessingInputAudio, setIsProcessingInputAudio] = useState(false);

	useEffect(() => {
		setHardcoreModeState(user?.hardcore_mode ?? false);
	}, [user]);

	const handleMessage = useCallback((data: MessageData) => {
		if (data instanceof ArrayBuffer) {
			eventsRef.current.emit("response_audio_chunk_receive", data);
			return;
		}

		const msg: WSServerMessage = JSON.parse(data as string);

		switch (msg.name) {
			case "response_subtitle":
				eventsRef.current.emit("response_subtitle_receive", msg);
				break;

			case "response_done":
				setIsProcessingInputAudio(false);
				eventsRef.current.emit("response_process_done", msg);
				break;
		}
	}, []);

	const { connecting, connect, send } = useWebsocket({
		url: `${WS_URL}?access_token=${localStorage.getItem("access_token")}`,
		onClose: () =>
			eventsRef.current.emit(
				"error",
				"WebSocket connection unexpectedly closed. Try refreshing the page.",
			),
		onMessage: handleMessage,
		onError: (e) => eventsRef.current.emit("error", e.type),
	});

	const sendInputAudioChunk = (chunk: ArrayBuffer) => {
		send(chunk);
	};

	const processInputAudio = () => {
		setIsProcessingInputAudio(true);
		send({ name: "process_input_audio" });
	};

	const setHardcoreMode = (value: boolean) => {
		setHardcoreModeState(value);
		send({ name: "set_hardcore_mode", value });
	};

	return (
		<FroglaiWebsocketContext
			value={{
				events: eventsRef.current,
				connecting,
				hardcoreMode,
				isProcessingInputAudio,
				connect,
				processInputAudio,
				sendInputAudioChunk,
				setHardcoreMode,
			}}
		>
			{children}
		</FroglaiWebsocketContext>
	);
}

function useFroglaiWebsocket({
	onResponseAudioChunkReceive,
	onResponseSubtitleReceive,
	onResponseProcessDone,
	onError,
}: UseFroglaiWebsocketOptions = {}) {
	const context = useContext(FroglaiWebsocketContext);

	useHandler(
		context.events,
		"response_audio_chunk_receive",
		onResponseAudioChunkReceive,
	);
	useHandler(context.events, "response_subtitle_receive", (msg) =>
		onResponseSubtitleReceive?.(msg.text, msg.frame),
	);
	useHandler(
		context.events,
		"response_process_done",
		(msg: ResponseDoneMessage) => onResponseProcessDone?.(msg.total_frames),
	);
	useHandler(context.events, "error", onError);

	if (!context) {
		throw new Error(
			"useFroglaiWebsocket must be used within an FroglaiWebsocketProvider",
		);
	}

	return context;
}

export { FroglaiWebsocketProvider, useFroglaiWebsocket };
