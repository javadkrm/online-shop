import axios from "axios";

export interface ApiErrorResponse {
    message?: unknown;
    error?: unknown;
    errors?: unknown;
}

export interface ApiError {
    message: string;
    status?: number;
    errors?: Record<string, string[]>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function getValidationErrors(value: unknown): Record<string, string[]> | undefined {
    if (!isRecord(value)) {
        return undefined;
    }

    const errors: Record<string, string[]> = {};

    for (const [field, messages] of Object.entries(value)) {
        if (typeof messages === "string") {
            errors[field] = [messages];
            continue;
        }

        if (Array.isArray(messages)) {
            const stringMessages = messages.filter(
                (message): message is string => typeof message === "string"
            );
            if (stringMessages.length > 0) {
                errors[field] = stringMessages;
            }
        }
    }

    return Object.keys(errors).length > 0 ? errors : undefined;
}

function getMessage(value: unknown): string | undefined {
    return typeof value === "string" && value.trim()
        ? value
        : undefined;
}

function normalizeError(
    data: unknown,
    status?: number,
    fallbackMessage?: string
): ApiError {
    const responseData = isRecord(data) ? data : undefined;
    const errors = getValidationErrors(responseData?.errors);
    const validationMessage = errors
        ? Object.values(errors).flat()[0]
        : undefined;

    return {
        message:
            getMessage(responseData?.message) ??
            getMessage(responseData?.error) ??
            validationMessage ??
            fallbackMessage ??
            (status ? `Request failed with status code ${status}.` : undefined) ??
            "An unexpected error occurred.",
        status,
        errors,
    };
}

export function getApiErrorMessage(error: unknown): ApiError {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        return normalizeError(
            error.response?.data,
            error.response?.status,
            error.message
        );
    }

    if (isRecord(error)) {
        const status = typeof error.status === "number"
            ? error.status
            : isRecord(error.data) && typeof error.data.status === "number"
                ? error.data.status
                : undefined;

        if ("data" in error) {
            return normalizeError(error.data, status, getMessage(error.error));
        }

        if ("message" in error || "error" in error || "errors" in error || "status" in error) {
            return normalizeError(error, status, getMessage(error.error));
        }
    }

    if (typeof error === "string" && error.trim()) {
        return { message: error };
    }

    if (error instanceof Error) {
        return { message: error.message || "An unexpected error occurred." };
    }

    return { message: "An unexpected error occurred." };
}
