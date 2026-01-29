import { PulseLoader } from "react-spinners";

function LoadingSpinner() {
	return (
		<div className="absolute inset-0 z-50 flex items-center justify-center">
			<PulseLoader color="#f7f4e6" size={30} margin={8} />
		</div>
	);
}

export default LoadingSpinner;
