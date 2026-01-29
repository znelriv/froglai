import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	authApi,
	type UserCreate,
	type UserLogin,
	type UserPublic,
} from "@/api/auth";

const isLoggedIn = () => {
	return localStorage.getItem("access_token") !== null;
};

const useAuth = () => {
	const navigate = useNavigate();

	const { data: user } = useQuery<UserPublic | null, Error>({
		queryKey: ["currentUser"],
		queryFn: authApi.getUser,
		enabled: isLoggedIn(),
	});

	const login = async (data: UserLogin) => {
		const { access_token } = await authApi.login(data);
		localStorage.setItem("access_token", access_token);
	};

	const loginMutation = useMutation({
		mutationFn: login,
		onSuccess: () => {
			navigate({ to: "/" });
		},
		onError: () => {},
	});

	const logout = async () => {
		await authApi.logout();
		localStorage.removeItem("access_token");
	};

	const logoutMutation = useMutation({
		mutationFn: logout,
		onSuccess: () => {
			navigate({ to: "/" });
		},
		onError: () => {},
	});

	const signup = async (data: UserCreate) => {
		await authApi.signup(data);
	};

	const signupMutation = useMutation({
		mutationFn: signup,
		onSuccess: () => {
			navigate({ to: "/login", search: { registered: true } });
		},
		onError: () => {},
	});

	return { user, loginMutation, logoutMutation, signupMutation };
};

export { isLoggedIn };
export default useAuth;
