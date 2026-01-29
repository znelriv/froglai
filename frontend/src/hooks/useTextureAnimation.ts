import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Mesh, MeshStandardMaterial } from "three";

interface TextureAnimationFrame {
	frame: number;
	tile: number;
}

interface UseTextureAnimationOptions {
	mesh: Mesh | undefined;
	frames: TextureAnimationFrame[];
	tilesHorizontal: number;
	loop?: boolean;
	resetTile?: number;
}

interface TextureAnimationControls {
	isOngoing: boolean;
	start: () => void;
	stop: () => void;
	reset: () => void;
}

function useTextureAnimation({
	mesh,
	frames,
	tilesHorizontal,
	loop = false,
	resetTile = 0,
}: UseTextureAnimationOptions): TextureAnimationControls {
	const frameCountRef = useRef(0);
	const isOngoingRef = useRef(false);
	const [isOngoing, setIsOngoing] = useState(false);

	const maxFrame = Math.max(...frames.map((f) => f.frame));

	const setTile = (tile: number) => {
		if (!mesh || !mesh.isMesh) return;
		const material = mesh.material as MeshStandardMaterial;

		if (material.map) {
			material.map.offset.x = tile / tilesHorizontal;
		}
	};

	useFrame(() => {
		if (!isOngoingRef.current || !mesh) return;

		// TODO: Can use a counter to prevent searching each frame
		const currentFrame = frames.find((f) => f.frame === frameCountRef.current);
		if (currentFrame !== undefined) {
			setTile(currentFrame.tile);
		}

		frameCountRef.current += 1;

		if (frameCountRef.current > maxFrame) {
			if (loop) {
				frameCountRef.current = 0;
			} else {
				isOngoingRef.current = false;
				setIsOngoing(false);
				frameCountRef.current = 0;
			}
		}
	});

	const start = () => {
		if (!isOngoingRef.current) {
			frameCountRef.current = 0;
			isOngoingRef.current = true;
			setIsOngoing(true);
		}
	};

	const stop = () => {
		isOngoingRef.current = false;
		setIsOngoing(false);
	};

	const reset = () => {
		frameCountRef.current = 0;
		setTile(resetTile);
	};

	return { isOngoing, start, stop, reset };
}

export default useTextureAnimation;
