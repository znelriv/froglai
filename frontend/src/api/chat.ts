export interface ResponseSubtitleMessage {
	name: "response_subtitle";
	text: string;
	frame: number;
}

export interface ResponseDoneMessage {
	name: "response_done";
	total_frames: number;
}

export type WSServerMessage = ResponseSubtitleMessage | ResponseDoneMessage;
