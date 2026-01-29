import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import zod from "zod";
import type { UserLogin } from "@/api/auth";
import useAuth, { isLoggedIn } from "@/hooks/useAuth";

const loginSchema = zod.object({
	username: zod.email({ message: "Please enter a valid email" }),
	password: zod.string().min(1, { message: "Password is required" }),
});

const searchParamsSchema = zod.object({
	registered: zod.boolean().optional(),
});

export const Route = createFileRoute("/login")({
	component: Login,
	validateSearch: searchParamsSchema,
	beforeLoad: async () => {
		if (isLoggedIn()) {
			throw redirect({ to: "/" });
		}
	},
	head: () => ({
		meta: [
			{
				title: "FrogLAI - Login",
			},
		],
	}),
});

function Login() {
	const { registered } = Route.useSearch();
	const { loginMutation } = useAuth();

	const {
		handleSubmit,
		formState: { errors },
		register,
		setError,
	} = useForm({
		resolver: zodResolver(loginSchema),
		mode: "onBlur",
	});

	const onSubmit = (data: UserLogin) => {
		if (loginMutation.isPending) return;
		loginMutation.mutate(data, {
			onError: (e) => {
				const message =
					(e instanceof AxiosError && e.response?.data?.detail) ||
					"Login failed. Please try again.";

				setError("root", { message });
			},
		});
	};

	return (
		<div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-green-darker">
			<h1 className="mb-5 font-bold text-6xl tracking-wider">FrogLAI</h1>

			<form
				className="flex min-w-[20rem] flex-col gap-7"
				method="POST"
				onSubmit={handleSubmit(onSubmit)}
			>
				{registered && (
					<div className="form-success">
						Registration successful! Please log in.
					</div>
				)}

				<div className="flex flex-col gap-4">
					{errors.root && (
						<div className="form-error">{errors.root.message}</div>
					)}

					<div className="flex flex-col gap-1">
						<label htmlFor="username">Email</label>
						<input
							className={errors.username ? "border border-error" : ""}
							type="email"
							id="username"
							placeholder="email@example.com"
							autoComplete="email"
							{...register("username")}
						/>
						{errors.username && (
							<span className="form-error">{errors.username.message}</span>
						)}
					</div>

					<div className="flex flex-col gap-1">
						<label htmlFor="password">Password</label>
						<input
							className={errors.password ? "border border-error" : ""}
							type="password"
							id="password"
							placeholder="••••••••"
							autoComplete="current-password"
							{...register("password")}
						/>
						{errors.password && (
							<span className="form-error">{errors.password.message}</span>
						)}

						{/* <a className="link" href="">
                Forgot password?
              </a> */}
					</div>
				</div>

				<div className="flex flex-col gap-2">
					<button type="submit" className="button">
						Login
					</button>
				</div>

				<p className="text-center">
					Don't have an account?{" "}
					<Link className="link ml-2" to="/signup">
						Sign up
					</Link>
				</p>
			</form>
		</div>
	);
}
