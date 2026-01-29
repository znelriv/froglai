import Modal from "./Modal";

function MicrophonePermissionModal() {
	return (
		<Modal>
			<div className="flex flex-col items-center justify-center gap-5">
				<h1 className="font-bold text-5xl tracking-wider">Microphone Needed</h1>
				<p className="text-2xl">
					Please allow microphone access so FrogLee can hear you.
				</p>
			</div>
		</Modal>
	);
}

export default MicrophonePermissionModal;
