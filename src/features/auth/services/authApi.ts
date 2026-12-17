
import type {
    LoginRequest,
    RegisterRequest,
    AuthApiResponse,
    AuthResponse,
    AuthApiUser,
    CurrentUserApiResponse,
    User,
} from "../types/authTypes";
import axiosInstance from "../../../services/api/axiosInstance";
import { getAccessToken } from "./authStorage";

const MOCK_ACCESS_TOKEN = "dev-admin-access-token";
const MOCK_AUTH_USER: AuthApiUser = {
    id: "dev-admin",
    firstName: "MJ",
    lastName: "Karimi",
    email: "mjkarimi@gmail.com",
    role: "admin",
};

function normalizeApiUser(user: AuthApiUser): User {
    if (
        !user ||
        (typeof user.id !== "string" && typeof user.id !== "number") ||
        typeof user.firstName !== "string" ||
        typeof user.lastName !== "string" ||
        typeof user.email !== "string" ||
        (user.role !== "admin" && user.role !== "user")
    ) {
        throw new Error("The authentication server returned an invalid user.");
    }

    return {
        id: String(user.id),
        name: `${user.firstName} ${user.lastName}`.trim(),
        email: user.email,
        role: user.role,
        image: user.image,
    };
}

function normalizeAuthResponse(response: AuthApiResponse): AuthResponse {
    if (!response?.user || !response.accessToken) {
        throw new Error("The authentication server returned an invalid response.");
    }

    return {
        message: response.message,
        accessToken: response.accessToken,
        user: normalizeApiUser(response.user),
    };
}

export async function loginApi(data: LoginRequest): Promise<AuthResponse> {
    if (import.meta.env.DEV) {
        if (
            data.email.trim().toLowerCase() === MOCK_AUTH_USER.email &&
            data.password === "mj123"
        ) {
            return normalizeAuthResponse({
                message: "Development login successful.",
                accessToken: MOCK_ACCESS_TOKEN,
                user: MOCK_AUTH_USER,
            });
        }

        throw {
            status: 401,
            message: "Invalid email or password.",
        };
    }

    const response = await axiosInstance.post<AuthApiResponse>(
        "/auth/login",
        data
    );

    return normalizeAuthResponse(response.data);
}

export async function getCurrentUserApi(): Promise<User> {
    if (import.meta.env.DEV) {
        if (getAccessToken() !== MOCK_ACCESS_TOKEN) {
            throw {
                status: 401,
                message: "The development session is invalid.",
            };
        }

        return normalizeApiUser(MOCK_AUTH_USER);
    }

    const response = await axiosInstance.get<CurrentUserApiResponse>(
        "/auth/me"
    );

    if (!response.data?.user) {
        throw new Error("The authentication server returned an invalid user.");
    }

    return normalizeApiUser(response.data.user);
}

export async function registerApi(
    data: RegisterRequest
): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthApiResponse>(
        "/auth/register",
        data
    );

    return normalizeAuthResponse(response.data);
}
