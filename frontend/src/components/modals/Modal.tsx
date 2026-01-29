interface ModalProps {
	children: React.ReactNode;
	show?: boolean;
	onClick?: () => void;
}

function Modal({ children, show = true, onClick }: ModalProps) {
	if (!show) return null;

	return (
		<div
			className="absolute inset-0 z-50 select-none"
			onClick={onClick}
			onKeyDown={(e) => e.key === "Enter" && onClick?.()}
		>
			<div className="absolute inset-0 m-14 flex items-center justify-center rounded-2xl bg-black/50">
				{children}
			</div>
		</div>
	);
}

export default Modal;
