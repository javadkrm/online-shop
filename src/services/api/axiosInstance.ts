
import axios, {
    type InternalAxiosRequestConfig,
} from "axios";
import { getApiErrorMessage } from "./apiErrorHandler";
import { getAccessToken } from "../../features/auth/services/authStorage";
import { AUTH_SESSION_EXPIRED_EVENT } from "./authSessionEvents";

interface RequestAuthContext {
    sessionVersion: number;
    hasAccessToken: boolean;
}

const requestAuthContexts = new WeakMap<
    InternalAxiosRequestConfig,
    RequestAuthContext
>();
let authSessionVersion = 0;
let authFailureNotified = false;

function isAuthCredentialRequest(url = ""): boolean {
    const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, "");
    return path.endsWith("/auth/login") || path.endsWith("/auth/register");
}

function targetsConfiguredApi(config: InternalAxiosRequestConfig): boolean {
    const baseURL = config.baseURL ?? axiosInstance.defaults.baseURL;
    if (!baseURL) return false;

    try {
        const apiOrigin = new URL(baseURL).origin;
        const requestOrigin = new URL(config.url ?? "", baseURL).origin;
        return requestOrigin === apiOrigin;
    } catch {
        return false;
    }
}

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: false,
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken = getAccessToken();
        const shouldAttachToken = Boolean(
            accessToken && targetsConfiguredApi(config)
        );

        requestAuthContexts.set(config, {
            sessionVersion: authSessionVersion,
            hasAccessToken: shouldAttachToken,
        });

        if (shouldAttachToken && accessToken) {
            config.headers.set("Authorization", `Bearer ${accessToken}`);
        }

        if (import.meta.env.DEV) {
            console.log(
                `[API Request]: ${config.method?.toUpperCase()} ${config.url}`
            );
        }

        return config;
    },
    (error) => {
        return Promise.reject(getApiErrorMessage(error));
    }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        if (
            isAuthCredentialRequest(response.config.url) &&
            typeof response.data?.accessToken === "string" &&
            response.data.accessToken.length > 0
        ) {
            authSessionVersion += 1;
            authFailureNotified = false;
        }

        return response;
    },
    (error: unknown) => {
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 401 &&
            error.config &&
            !isAuthCredentialRequest(error.config.url)
        ) {
            const requestContext = requestAuthContexts.get(error.config);
            if (
                requestContext?.hasAccessToken &&
                requestContext.sessionVersion === authSessionVersion &&
                !authFailureNotified
            ) {
                authFailureNotified = true;
                authSessionVersion += 1;
                window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
            }
        }

        const apiError = getApiErrorMessage(error);

        if (import.meta.env.DEV) {
            console.error("[API Error]:", apiError);
        }

        return Promise.reject(apiError);
    }
);
export default axiosInstance;
