
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";

import {
    loginSchema,
    type LoginFormValues
} from "../../../features/auth/schemas/loginSchema";

import { loginUser } from "../../../features/auth/authThunks";
import { clearAuthError } from "../../../features/auth/authSlice";

import {
    useAppDispatch,
    useAppSelector
} from "../../../app/hooks";
import './Login.scss'

function Login() {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        mode: "onChange"
    });

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { status, error } = useAppSelector(
        state => state.auth
    );

    const onSubmit = async (data: LoginFormValues) => {
        try {
            await dispatch(loginUser(data)).unwrap();
            const from = location.state?.from;
            const redirectTo = typeof from?.pathname === "string"
                ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`
                : "/";
            navigate(redirectTo, { replace: true });
        } catch {
            // Error is already stored in Redux
        }
    };

    return (
        <section className="login-page">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        {...register("email", {
                            onChange: () => dispatch(clearAuthError())
                        })}
                    />
                    {errors.email && <p>{errors.email.message}</p>}
                </div>

                <div>
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        {...register("password", {
                            onChange: () => dispatch(clearAuthError())
                        })}
                    />
                    {errors.password && <p>{errors.password.message}</p>}
                </div>

                {error && <p role="alert">{error.message}</p>}

                <button
                    type="submit"
                    disabled={isSubmitting || status === "loading" || status === "checking"}
                >
                    {status === "checking"
                        ? "Checking session..."
                        : status === "loading"
                            ? "Loading..."
                            : "Login"}
                </button>
            </form>
        </section>
    );
}

export default Login;
