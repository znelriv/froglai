import { useCallback, useEffect } from "react";

interface UsePushToTalkOptions {
	disabled?: boolean;
	onHold?: () => void;
	onRelease?: () => void;
}

function usePushToTalk({
	disabled = false,
	onHold,
	onRelease,
}: UsePushToTalkOptions) {
	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
			if (disabled) return;

			if (e.code === "Space" && !e.repeat) {
				e.preventDefault();
				onHold?.();
			}
		},
		[disabled, onHold],
	);

	const handleKeyUp = useCallback(
		(e: KeyboardEvent) => {
			if (disabled) return;

			if (e.code === "Space") {
				e.preventDefault();
				onRelease?.();
			}
		},
		[disabled, onRelease],
	);

	useEffect(() => {
		document.addEventListener("keydown", handleKeyDown);
		document.addEventListener("keyup", handleKeyUp);

		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("keyup", handleKeyUp);
		};
	}, [handleKeyDown, handleKeyUp]);

	return { onHold, onRelease };
}

export default usePushToTalk;
