/** biome-ignore-all lint/a11y/noStaticElementInteractions: Not applicable */

import { useEffect, useState } from "react";
import ToggleSidebarButton from "../ToggleSidebarButton";
import SidebarNav from "./SidebarNav";

interface SidebarProps {
	hardcoreMode: boolean;
	onHardcoreModeChange: (enabled: boolean) => void;
}

function Sidebar({ hardcoreMode, onHardcoreModeChange }: SidebarProps) {
	const [open, setOpen] = useState(false);

	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("keydown", handleEscape);
		return () => document.removeEventListener("keydown", handleEscape);
	}, []);

	return (
		<>
			<ToggleSidebarButton
				className="absolute top-4 left-4 z-10"
				onClick={() => setOpen(true)}
			/>

			{/** biome-ignore lint/a11y/useKeyWithClickEvents: Not applicable */}
			<div
				className={`absolute inset-0 z-20 transition-all duration-300 ${
					open ? "visible bg-black/50" : "invisible"
				}`}
				onClick={() => setOpen(false)}
			></div>

			<div
				role="dialog"
				aria-modal="true"
				aria-label="Sidebar"
				className={`absolute top-0 left-0 z-20 h-full w-92 transform bg-green-darker shadow-lg transition-transform duration-300 ${
					open ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				<SidebarNav
					hardcoreMode={hardcoreMode}
					onHardcoreModeChange={onHardcoreModeChange}
				/>
			</div>
		</>
	);
}

export default Sidebar;
