
export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
    image?: string;
}

export type AuthStatus =
    | "idle"
    | "loading"
    | "succeeded"
    | "failed";

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    status: AuthStatus;
    error: string | null;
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

export interface AuthResponse {
    user: User;
}
