import type { User } from "../types/authTypes";

const AUTH_STORAGE_KEY = "auth_user";
const AUTH_TOKEN_STORAGE_KEY = "access_token";

export function saveAuthUser(user: User): void {
    localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify(user)
    );
}

export function getAccessToken(): string | null {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function saveAccessToken(accessToken: string): void {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, accessToken);
}

export function removeAccessToken(): void {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}

export function getAuthUser(): User | null {
    try {
        const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!storedUser) return null;

        return JSON.parse(storedUser) as User;
    } catch {
        removeAuthUser();
        return null;
    }
}

export function removeAuthUser(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
}