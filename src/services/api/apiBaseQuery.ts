import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { getApiErrorMessage } from "./apiErrorHandler";

export function createApiBaseQuery(baseUrl: string) {
    const baseQuery = fetchBaseQuery({ baseUrl });

    return async (
        args: Parameters<typeof baseQuery>[0],
        api: Parameters<typeof baseQuery>[1],
        extraOptions: Parameters<typeof baseQuery>[2]
    ) => {
        const result = await baseQuery(args, api, extraOptions);

        if (result.error) {
            const apiError = getApiErrorMessage(result.error);

            return {
                error: {
                    status: "CUSTOM_ERROR" as const,
                    error: apiError.message,
                    data: apiError,
                },
            };
        }

        return result;
    };
}
