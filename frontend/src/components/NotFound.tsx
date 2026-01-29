import { Link } from "@tanstack/react-router";

function NotFound() {
	return (
		<div className="flex h-screen w-screen flex-col items-center justify-center gap-5 bg-green-darker p-5 text-center">
			<h1 className="font-bold text-9xl tracking-wider">404 :(</h1>

			<p className="text-2xl">
				Return home <Link to="/">here</Link>.
			</p>
		</div>
	);
}

export default NotFound;
