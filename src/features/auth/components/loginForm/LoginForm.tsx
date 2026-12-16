
import { useReducer, type ChangeEvent, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"

import { loginUser } from "../../authThunks"
import { useAppDispatch, useAppSelector } from "../../../../app/hooks"

interface FormState {
    email: string
    password: string
}

type FormAction = {
    type: "CHANGE_FIELD"
    field: keyof FormState
    value: string
} | {
    type: "RESET"
}

const initialState: FormState = {
    email: "",
    password: ""
}

function formReducer(
    state: FormState,
    action: FormAction
): FormState {
    switch (action.type) {
        case "CHANGE_FIELD":
            return {
                ...state,
                [action.field]: action.value
            }

        case "RESET":
            return initialState

        default:
            return state
    }
}

function Login() {
    const [form, dispatchForm] = useReducer(formReducer, initialState)

    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { status, error } = useAppSelector((state) => state.auth)

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        dispatchForm({
            type: "CHANGE_FIELD",
            field: e.target.name as keyof FormState,
            value: e.target.value
        })
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        try {
            await dispatch(loginUser({
                email: form.email.trim(),
                password: form.password
            })).unwrap()
            dispatchForm({ type: "RESET" })
            navigate("/")
        } catch {
            // The rejected thunk stores the error in Redux.
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                name="email"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
            />

            <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
            />

            {error && <p role="alert">{error.message}</p>}

            <button type="submit" disabled={status === "loading" || status === "checking"}>
                {status === "loading" || status === "checking" ? "Loading..." : "Login"}
            </button>

            <button
                type="button"
                onClick={() => dispatchForm({ type: "RESET" })}
            >
                Reset
            </button>
        </form>
    )
}

export default Login
