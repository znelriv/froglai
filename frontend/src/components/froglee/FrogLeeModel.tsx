import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect } from "react";
import type { Mesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import frogLeeModelPath from "@/assets/model/froglee.glb?url";
import useTextureAnimation from "@/hooks/useTextureAnimation";

const BLINK_RATIO = 0.002;
const MODEL_ROTATION = Math.PI;
const MODEL_Y_OFFSET = -0.1;

const BLINK_FRAMES = [
	{ frame: 0, tile: 1 },
	{ frame: 10, tile: 0 },
];

const TALK_FRAMES = [
	{ frame: 0, tile: 1 },
	{ frame: 12, tile: 0 },
	{ frame: 24, tile: 1 },
];

interface FrogLeeModelProps {
	isTalking?: boolean;
}

function FrogLeeModel({ isTalking = false }: FrogLeeModelProps) {
	const { scene } = useLoader(GLTFLoader, frogLeeModelPath);

	const blinkAnimation = useTextureAnimation({
		mesh: scene.getObjectByName("Eye_Region") as Mesh | undefined,
		tilesHorizontal: 2,
		frames: BLINK_FRAMES,
	});

	const talkAnimation = useTextureAnimation({
		mesh: scene.getObjectByName("Mouth_Region") as Mesh | undefined,
		tilesHorizontal: 2,
		frames: TALK_FRAMES,
		loop: true,
		resetTile: 0,
	});

	useFrame(() => {
		if (!blinkAnimation.isOngoing && Math.random() < BLINK_RATIO) {
			blinkAnimation.start();
		}
	});

	useEffect(() => {
		if (isTalking) {
			talkAnimation.start();
		} else {
			talkAnimation.stop();
			talkAnimation.reset();
		}
	}, [isTalking, talkAnimation]);

	return (
		<primitive
			object={scene}
			rotation-y={MODEL_ROTATION}
			position-y={MODEL_Y_OFFSET}
		/>
	);
}

export default FrogLeeModel;
