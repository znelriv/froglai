import classNames from "classnames";
import { Settings } from "lucide-react";

interface ToggleSidebarButtonProps {
	className?: string;
	onClick?: () => void;
}

function ToggleSidebarButton({ className, onClick }: ToggleSidebarButtonProps) {
	return (
		<button
			className={classNames(
				className,
				"rounded-lg bg-green-dark p-2 transition-colors hover:cursor-pointer hover:brightness-110 active:brightness-90",
			)}
			type="button"
			onClick={onClick}
		>
			<Settings color="var(--color-yellow)" />
		</button>
	);
}

export default ToggleSidebarButton;
