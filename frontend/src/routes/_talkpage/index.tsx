import { createFileRoute, redirect } from "@tanstack/react-router";
import { isLoggedIn } from "@/hooks/useAuth";
import TalkPage from "./-TalkPage";

export const Route = createFileRoute("/_talkpage/")({
	component: Index,
	beforeLoad: async () => {
		if (!isLoggedIn()) {
			throw redirect({ to: "/login" });
		}
	},
});

function Index() {
	return <TalkPage />;
}
