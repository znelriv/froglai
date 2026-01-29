import Modal from "./Modal";

interface ClickToStartModalProps {
	onClick: () => void;
}

export default function ClickToStartModal({ onClick }: ClickToStartModalProps) {
	return (
		<Modal onClick={onClick}>
			<div className="flex flex-col items-center justify-center gap-5">
				<h1 className="font-bold text-5xl tracking-wider">Click Needed</h1>
				<p className="text-2xl">Please click the screen to start!</p>
			</div>
		</Modal>
	);
}
