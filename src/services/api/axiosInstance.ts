
import axios from "axios";
import { getApiErrorMessage } from "./apiErrorHandler";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        // قبل از ارسال درخواست اجرا می‌شود.

        if (import.meta.env.DEV) {
            console.log(
                `[API Request]: ${config.method?.toUpperCase()} ${config.url}`
            );
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const apiError = getApiErrorMessage(error);

        if (import.meta.env.DEV) {
            console.error("[API Error]:", apiError);
        }

        return Promise.reject(apiError);
    }
);
export default axiosInstance;
