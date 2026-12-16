
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import {
    registerSchema,
    type RegisterFormValues
} from "../../../features/auth/schemas/registerSchema";

import { registerUser } from "../../../features/auth/authThunks";
import { clearAuthError } from "../../../features/auth/authSlice";

import {
    useAppDispatch,
    useAppSelector
} from "../../../app/hooks";
import './Register.scss'

function Register() {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: "onChange"
    });

    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { status, error } = useAppSelector(
        state => state.auth
    );

    const onSubmit = async (data: RegisterFormValues) => {
        try {
            await dispatch(registerUser({
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                password: data.password
            })).unwrap();

            navigate("/");
        } catch {
            // Error is already stored in Redux
        }
    };

    return (
        <section className="register-page">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div>
                    <label htmlFor="firstName">First Name</label>
                    <input id="firstName" {...register("firstName")} />
                    {errors.firstName && <p>{errors.firstName.message}</p>}
                </div>

                <div>
                    <label htmlFor="lastName">Last Name</label>
                    <input id="lastName" {...register("lastName")} />
                    {errors.lastName && <p>{errors.lastName.message}</p>}
                </div>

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
                        {...register("password")}
                    />
                    {errors.password && <p>{errors.password.message}</p>}
                </div>

                <div>
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        {...register("confirmPassword")}
                    />
                    {errors.confirmPassword && (
                        <p>{errors.confirmPassword.message}</p>
                    )}
                </div>

                {error && <p role="alert">{error.message}</p>}

                <button
                    type="submit"
                    disabled={isSubmitting || status === "loading" || status === "checking"}
                >
                    {status === "checking"
                        ? "Checking session..."
                        : status === "loading"
                            ? "Registering..."
                            : "Register"}
                </button>
            </form>
        </section>
    );
}

export default Register;
