import classNames from "classnames";

interface SubtitlesProps {
	text: string;
	className?: string;
}

export default function Subtitles({ text, className }: SubtitlesProps) {
	return (
		<div className="flex h-32 items-center justify-center overflow-hidden">
			<p className={classNames("select-none text-3xl", className)}>{text}</p>
		</div>
	);
}
