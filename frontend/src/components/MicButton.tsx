import classNames from "classnames";
import { Mic } from "lucide-react";

interface MicButtonProps {
	className?: string;
	disabled?: boolean;
	onHold?: () => void;
	onRelease?: () => void;
}

function MicButton({ className, disabled, onHold, onRelease }: MicButtonProps) {
	return (
		<button
			className={classNames(
				"flex h-[min(125px,28vmin)] w-[min(125px,28vmin)] items-center justify-center rounded-2xl bg-pink transition-transform",
				disabled
					? "cursor-not-allowed opacity-50"
					: "cursor-pointer hover:scale-105 hover:brightness-110 active:scale-95 active:brightness-90",
				className,
			)}
			type="button"
			disabled={disabled}
			onMouseDown={onHold}
			onMouseUp={onRelease}
			onTouchStart={onHold}
			onTouchEnd={onRelease}
		>
			<Mic className="h-[55%] w-[55%]" color="var(--color-yellow)" />
		</button>
	);
}

export default MicButton;
