import { OrbitControls } from "@react-three/drei";
import { type CameraProps, Canvas, useFrame } from "@react-three/fiber";
import classNames from "classnames";
import { useRef } from "react";
import type { DirectionalLight } from "three";
import FrogLeeModel from "./FrogLeeModel";

interface FrogLeeModelContainerProps {
	className?: string;
	isTalking?: boolean;
}

const CAMERA_PROPS: CameraProps = {
	fov: 75,
	zoom: 3.15,
};

function CameraFollowLight({ ...props }) {
	const lightRef = useRef<DirectionalLight>(null);

	useFrame(({ camera }) => {
		if (lightRef.current) {
			lightRef.current.position.copy(camera.position);
		}
	});

	return <directionalLight ref={lightRef} {...props} />;
}

function FrogLeeModelContainer({
	className,
	isTalking,
}: FrogLeeModelContainerProps) {
	return (
		<Canvas
			className={classNames(className, "cursor-grab")}
			camera={CAMERA_PROPS}
		>
			<FrogLeeModel isTalking={isTalking} />

			<ambientLight intensity={Math.PI / 1.5} />
			<CameraFollowLight color="white" intensity={0.5} />
			<spotLight
				color="yellow"
				castShadow={true}
				position={[0, 4, 0]}
				angle={0.138 * Math.PI}
				power={50}
			/>

			<OrbitControls
				enableZoom={false}
				enablePan={false}
				minPolarAngle={Math.PI / 2}
				maxPolarAngle={Math.PI / 2}
			/>
		</Canvas>
	);
}

export default FrogLeeModelContainer;
