import classNames from "classnames";
import { useEffect, useRef, useState } from "react";

import FrogLeeModelContainer from "@/components/froglee/FrogLeeModelContainer";
import LoadingSpinner from "@/components/LoadingSpinner";
import MicButton from "@/components/MicButton";
import ClickToStartModal from "@/components/modals/ClickToStartModal";
import ErrorModal from "@/components/modals/ErrorModal";
import MicrophonePermissionModal from "@/components/modals/MicrophonePermissionModal";
import Subtitles from "@/components/Subtitles";
import Sidebar from "@/components/sidebar/Sidebar";
import { useAudioContext } from "@/contexts/AudioContextProvider";
import { useFroglaiWebsocket } from "@/contexts/FroglaiWebsocketProvider";
import { useMicrophone } from "@/contexts/MicrophoneProvider";
import useAudioInput from "@/hooks/useAudioInput";
import usePushToTalk from "@/hooks/usePushToTalk";
import useResponsePlayer from "@/hooks/useResponsePlayer";

type InitState =
	| "starting"
	| "no_microphone"
	| "no_websocket"
	| "no_audiocontext"
	| "ready";

function TalkPageBody() {
	const [error, setError] = useState("");

	const { initState, audioCtx } = useInitTalkPage();

	const {
		currentSubtitle,
		isTalking,
		pushAudio,
		pushSubtitle,
		signalResponseDone,
	} = useResponsePlayer();

	const {
		hardcoreMode,
		isProcessingInputAudio,
		processInputAudio,
		sendInputAudioChunk,
		setHardcoreMode,
	} = useFroglaiWebsocket({
		onResponseAudioChunkReceive: pushAudio,
		onResponseSubtitleReceive: pushSubtitle,
		onResponseProcessDone: signalResponseDone,
		onError: setError,
	});

	const { startRecording, pauseRecording } = useAudioInput({
		onAudioChunkReceive: sendInputAudioChunk,
		onRecordingPause: processInputAudio,
	});

	const disableTalking = isProcessingInputAudio || isTalking || !!error;

	usePushToTalk({
		disabled: disableTalking,
		onHold: startRecording,
		onRelease: pauseRecording,
	});

	return (
		<div className="h-screen w-screen bg-green-darker">
			<div
				className={classNames(
					"opacity-0 transition-opacity",
					initState === "ready" && "opacity-100",
				)}
			>
				<Sidebar
					hardcoreMode={hardcoreMode}
					onHardcoreModeChange={setHardcoreMode}
				/>

				<div className="absolute inset-0 flex flex-col items-center justify-center p-2">
					<div className="h-64 w-81.25">
						<FrogLeeModelContainer isTalking={isTalking} />
					</div>

					<Subtitles className="max-w-240 text-center" text={currentSubtitle} />

					<MicButton
						disabled={disableTalking}
						onHold={startRecording}
						onRelease={pauseRecording}
					/>
				</div>
			</div>

			<div
				className={classNames(
					"opacity-0 transition-opacity",
					initState !== "ready" && "opacity-100",
				)}
			>
				{initState === "no_websocket" ? (
					<LoadingSpinner />
				) : initState === "no_microphone" ? (
					<MicrophonePermissionModal />
				) : initState === "no_audiocontext" ? (
					<ClickToStartModal onClick={async () => await audioCtx.resume()} />
				) : null}
			</div>

			{error && <ErrorModal message={error} />}
		</div>
	);
}

function useInitTalkPage() {
	const hasInitRef = useRef(false);

	const [initState, setInitState] = useState<InitState>("starting");

	const microphone = useMicrophone();
	const froglaiWs = useFroglaiWebsocket();
	const audioCtx = useAudioContext();

	useEffect(() => {
		if (!microphone.hasPermission) {
			setInitState("no_microphone");
			return;
		}

		if (froglaiWs.connecting) {
			setInitState("no_websocket");
			return;
		}

		if (!audioCtx.ctx) {
			setInitState("no_audiocontext");
			return;
		}

		if (microphone.hasPermission && !froglaiWs.connecting && audioCtx.ctx) {
			setInitState("ready");
		}
	}, [microphone.hasPermission, froglaiWs.connecting, audioCtx.ctx]);

	useEffect(() => {
		if (hasInitRef.current) return;
		hasInitRef.current = true;

		const init = async () => {
			await microphone.startStream();
			await froglaiWs.connect();
			await audioCtx.resume();
		};

		init();

		return () => {};
	}, [audioCtx.resume, froglaiWs.connect, microphone.startStream]);

	return {
		initState,
		audioCtx,
	};
}

export default TalkPageBody;
