import useAuth from "@/hooks/useAuth";

interface SidebarNavProps {
	hardcoreMode: boolean;
	onHardcoreModeChange: (enabled: boolean) => void;
}

function SidebarNav({ hardcoreMode, onHardcoreModeChange }: SidebarNavProps) {
	const { user, logoutMutation } = useAuth();

	return (
		<div className="flex flex-col gap-6 px-6 py-8">
			<h1 className="font-bold text-4xl tracking-wider">FrogLAI</h1>

			<div className="flex flex-col gap-3">
				<h2 className="font-semibold text-lg">Settings</h2>

				<div className="flex items-center justify-between">
					<label htmlFor="hardcore">Hardcore Mode</label>
					<input
						type="checkbox"
						id="hardcore"
						checked={hardcoreMode}
						onChange={(e) => onHardcoreModeChange(e.target.checked)}
					/>
				</div>
			</div>

			<div className="flex flex-col gap-3">
				<h2 className="font-semibold text-lg">Account</h2>
				<div className="flex flex-col gap-1">
					<p className="text-sm">{user?.name}</p>
					<p className="text-sm">{user?.email}</p>
				</div>

				<button
					className="button mt-2"
					type="button"
					onClick={() => logoutMutation.mutate()}
				>
					Sign Out
				</button>
			</div>
		</div>
	);
}

export default SidebarNav;
