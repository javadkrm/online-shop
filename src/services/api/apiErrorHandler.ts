
import axios from "axios";

import type {
    ApiError,
    ApiErrorResponse,
} from "./apiTypes";

export function getApiErrorMessage(error: unknown): ApiError {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status;

        const responseData = error.response?.data;

        return {
            message:
                responseData?.message ??
                error.message ??
                "Something went wrong",
            status,
            errors: responseData?.errors,
        };
    }

    if (error instanceof Error) {
        return {
            message: error.message,
        };
    }

    return {
        message: "An unexpected error occurred.",
    };
}
