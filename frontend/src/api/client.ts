import axios from "axios";
import router from "@/router";
import type { AccessToken } from "./auth";

const apiClient = axios.create({
	baseURL: "/api",
	headers: {
		"Content-Type": "application/json",
	},
});

apiClient.interceptors.request.use((config) => {
	const token = localStorage.getItem("access_token");

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}

	return config;
});

apiClient.interceptors.response.use(
	(response) => response,
	async (err) => {
		const config = err.config;

		if (err.response.status === 401 && !config._retry) {
			config._retry = true;

			try {
				const res = await axios.post<AccessToken>(
					`/api/auth/refresh`,
					{},
					{ withCredentials: true },
				);
				localStorage.setItem("access_token", res.data.access_token);

				return apiClient(config);
			} catch {
				localStorage.removeItem("access_token");
				router.navigate({ to: "/login", replace: true });
			}
		}

		return Promise.reject(err);
	},
);

export default apiClient;
