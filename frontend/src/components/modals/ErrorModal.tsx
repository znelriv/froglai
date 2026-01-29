import Modal from "./Modal";

interface ErrorModalProps {
	message: string;
}

function ErrorModal({ message }: ErrorModalProps) {
	return (
		<Modal>
			<div className="flex flex-col items-center justify-center gap-5">
				<h1 className="font-bold text-5xl tracking-wider">Error :(</h1>
				<p className="text-2xl">{message}</p>
			</div>
		</Modal>
	);
}

export default ErrorModal;
