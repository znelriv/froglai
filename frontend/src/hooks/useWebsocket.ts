import { useCallback, useEffect, useState } from "react";

export type MessageData = object | ArrayBuffer | string;

interface UseWebsocketProps {
	url: string;
	onOpen?: () => void;
	onClose?: () => void;
	onMessage?: (data: MessageData) => void;
	onError?: (error: Event) => void;
}

function useWebsocket({
	url,
	onOpen,
	onClose,
	onMessage,
	onError,
}: UseWebsocketProps) {
	const [ws, setWs] = useState<WebSocket | null>(null);
	const [connecting, setConnecting] = useState(true);

	useEffect(() => {
		return () => {
			if (ws && ws.url !== url) {
				ws.close();
				setWs(null);
			}
		};
	}, [ws, url]);

	const connect = useCallback(async () => {
		return new Promise<void>((resolve) => {
			if (ws) return resolve();

			const websocket = new WebSocket(url);
			websocket.binaryType = "arraybuffer";

			websocket.addEventListener("open", () => {
				setConnecting(false);
				onOpen?.();

				resolve();
			});
			websocket.addEventListener("message", (e) => onMessage?.(e.data));
			websocket.addEventListener("close", () => {
				// if (e.code === 1008) {
				// 	// get new access token from refresh token
				// 	// if no access token, redirect to login page
				// 	// else set access token, reconnect websocket
				// }

				onClose?.();
			});
			websocket.addEventListener("error", (e) => onError?.(e));

			setWs(websocket);
		});
	}, [ws, url, onOpen, onClose, onMessage, onError]);

	const send = useCallback(
		(data: MessageData) => {
			if (!ws || ws.readyState !== WebSocket.OPEN) return;

			if (data instanceof ArrayBuffer) {
				ws.send(data);

				console.log(`[ws.send()] binary data (${data.byteLength} bytes)`);
			} else {
				const stringData = JSON.stringify(data);
				ws.send(stringData);

				console.log(`[ws.send()] message: ${stringData}`);
			}
		},
		[ws],
	);

	return { connecting, connect, send };
}

export default useWebsocket;
