import { AudioContextProvider } from "@/contexts/AudioContextProvider";
import { FroglaiWebsocketProvider } from "@/contexts/FroglaiWebsocketProvider";
import { MicrophoneProvider } from "@/contexts/MicrophoneProvider";

interface TalkPageProvidersProps {
	children?: React.ReactNode;
}

function TalkPageProviders({ children }: TalkPageProvidersProps) {
	return (
		<MicrophoneProvider>
			<FroglaiWebsocketProvider>
				<AudioContextProvider>{children}</AudioContextProvider>
			</FroglaiWebsocketProvider>
		</MicrophoneProvider>
	);
}

export default TalkPageProviders;
