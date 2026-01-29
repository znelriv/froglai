import type { Emitter, Handler } from "mitt";
import { useEffect } from "react";

function useHandler<
	Events extends Record<string, unknown>,
	Key extends keyof Events,
>(emitter: Emitter<Events>, eventName: Key, handler?: Handler<Events[Key]>) {
	useEffect(() => {
		if (!emitter || !handler) return;

		emitter.on(eventName, handler);

		return () => {
			emitter.off(eventName, handler);
		};
	}, [emitter, eventName, handler]);
}

export default useHandler;
