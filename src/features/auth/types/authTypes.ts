
import type { ApiError } from "../../../services/api/apiErrorHandler";

export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
    image?: string;
}

export type AuthStatus =
    | "idle"
    | "checking"
    | "loading"
    | "succeeded"
    | "failed";

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    status: AuthStatus;
    error: ApiError | null;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

export interface AuthApiUser {
    id: string | number;
    firstName: string;
    lastName: string;
    email: string;
    role: "admin" | "user";
    image?: string;
}

export interface AuthApiResponse {
    message: string;
    user: AuthApiUser;
    accessToken: string;
}

/**
 * GET /auth/me response:
 * { "user": { "id": 1, "firstName": "Mohamad", "lastName": "Karimi",
 *   "email": "mohamad@example.com", "role": "user", "image": "..." } }
 * `image` is optional; the Bearer token is sent in the request header.
 */
export interface CurrentUserApiResponse {
    user: AuthApiUser;
}

export interface AuthResponse {
    message: string;
    user: User;
    accessToken: string;
}
