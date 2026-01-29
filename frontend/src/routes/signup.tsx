import { zodResolver } from "@hookform/resolvers/zod/dist/zod.js";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import zod from "zod";
import type { UserCreate } from "@/api/auth";
import useAuth, { isLoggedIn } from "@/hooks/useAuth";

const formSchema = zod
	.object({
		email: zod.email(),
		name: zod
			.string()
			.min(3, { message: "Name must be at least 3 characters" })
			.max(40, { message: "Name cannot exceed 40 characters" }),
		password: zod
			.string()
			.min(8, { message: "Password must be at least 8 characters" })
			.max(40, { message: "Password cannot exceed 40 characters" }),
		confirm_password: zod
			.string()
			.min(1, { message: "Please confirm your password" }),
	})
	.refine((data) => data.password === data.confirm_password, {
		message: "The passwords don't match",
		path: ["confirm_password"],
	});

export const Route = createFileRoute("/signup")({
	component: Signup,
	beforeLoad: async () => {
		if (isLoggedIn()) {
			throw redirect({ to: "/" });
		}
	},
	head: () => ({
		meta: [
			{
				title: "FrogLAI - Signup",
			},
		],
	}),
});

function Signup() {
	const { signupMutation } = useAuth();

	const {
		handleSubmit,
		formState: { errors },
		register,
		setError,
	} = useForm({
		resolver: zodResolver(formSchema),
		mode: "onBlur",
	});

	const onSubmit = (data: UserCreate) => {
		if (signupMutation.isPending) return;

		signupMutation.mutate(data, {
			onError: (e) => {
				const message =
					(e instanceof AxiosError && e.response?.data?.detail) ||
					"Signup failed. Please try again.";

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
				<div className="flex flex-col gap-4">
					{errors.root && (
						<div className="form-error">{errors.root.message}</div>
					)}

					<div className="flex flex-col gap-1">
						<label htmlFor="email">Email</label>
						<input
							type="email"
							id="email"
							placeholder="email@example.com"
							className={errors.email ? "border border-error" : ""}
							{...register("email")}
						/>
						{errors.email && (
							<span className="form-error">{errors.email.message}</span>
						)}
					</div>

					<div className="flex flex-col gap-1">
						<label htmlFor="name">Name</label>
						<input
							type="text"
							id="name"
							placeholder="Hamzia"
							className={errors.name ? "border border-error" : ""}
							{...register("name")}
						/>
						{errors.name && (
							<span className="form-error">{errors.name.message}</span>
						)}
					</div>

					<div className="flex flex-col gap-1">
						<label htmlFor="password">Password</label>
						<input
							type="password"
							id="password"
							placeholder="••••••••"
							autoComplete="current-password"
							className={errors.password ? "border border-error" : ""}
							{...register("password")}
						/>
						{errors.password && (
							<span className="form-error">{errors.password.message}</span>
						)}
					</div>

					<div className="flex flex-col gap-1">
						<label htmlFor="confirm_password">Confirm Password</label>
						<input
							type="password"
							id="confirm_password"
							placeholder="••••••••"
							autoComplete="new-password"
							className={errors.confirm_password ? "border border-error" : ""}
							{...register("confirm_password")}
						/>
						{errors.confirm_password && (
							<span className="form-error">
								{errors.confirm_password.message}
							</span>
						)}
					</div>
				</div>

				<div className="flex flex-col gap-2">
					<button type="submit" className="button">
						Sign Up
					</button>
				</div>

				<p className="text-center">
					Already have an account?{" "}
					<Link className="link ml-2" to="/login">
						Sign in
					</Link>
				</p>
			</form>
		</div>
	);
}
