import { baseApi } from "../../../services/api/baseApi";
import type { UsersResponse } from "../types/User";

function getUserListTags(result?: UsersResponse) {
    return [
        { type: "Users" as const, id: "LIST" },
        ...(result?.users.map(({ id }) => ({
            type: "User" as const,
            id,
        })) ?? []),
    ];
}

export const usersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getUsers: builder.query<
            UsersResponse,
            { limit: number; skip: number }
        >({
            query: ({ limit, skip }) => ({
                url: "users",
                params: {
                    limit,
                    skip,
                },
            }),
            providesTags: (result) => getUserListTags(result),
        }),

        searchUsers: builder.query<
            UsersResponse,
            { query: string; limit: number; skip: number }
        >({
            query: ({ query, limit, skip }) => ({
                url: "users/search",
                params: {
                    q: query,
                    limit,
                    skip,
                },
            }),
            providesTags: (result) => getUserListTags(result),
        }),
    }),
});

export const {
    useGetUsersQuery,
    useSearchUsersQuery,
} = usersApi;
