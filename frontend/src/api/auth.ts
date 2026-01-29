import apiClient from "./client";

export interface AccessToken {
	access_token: string;
	token_type: string;
}

export interface UserCreate {
	email: string;
	name: string;
	password: string;
}

export interface UserLogin {
	username: string;
	password: string;
}

export interface UserPublic {
	id: number;
	email: string;
	name: string;
	hardcore_mode: boolean;
}

export const authApi = {
	getUser: async () => {
		const res = await apiClient.get<UserPublic>("/users/");
		return res.data;
	},

	login: async (data: UserLogin) => {
		const res = await apiClient.post<AccessToken>("/auth/login", data, {
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
			},
			withCredentials: true,
		});
		return res.data;
	},

	logout: async () => {
		localStorage.removeItem("access_token/");
		await apiClient.post("/auth/logout");
	},

	signup: async (data: UserCreate) => {
		await apiClient.post("/users/", data);
	},
};
