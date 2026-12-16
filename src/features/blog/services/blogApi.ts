
import { createApi } from "@reduxjs/toolkit/query/react";
import { createApiBaseQuery } from "../../../services/api/apiBaseQuery";

import type {
    BlogPost,
    BlogResponse,
    BlogComment,
} from "../types/blogType";

export const blogApi = createApi({
    reducerPath: "blogApi",

    baseQuery: createApiBaseQuery("https://dummyjson.com/"),

    endpoints: (builder) => ({
        getPosts: builder.query<BlogResponse, { page: number; limit: number }>({
            query: ({ page, limit }) => ({
                url: "posts",
                params: {
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
        }),

        getPostById: builder.query<BlogPost, number>({
            query: (id) => `posts/${id}`,
        }),

        getPostComments: builder.query<{
            comments: BlogComment[];
            total: number;
            skip: number;
            limit: number;
        }, number>({
            query: (id) => `posts/${id}/comments`,
        }),
    }),
});

export const {
    useGetPostsQuery,
    useGetPostByIdQuery,
    useGetPostCommentsQuery,
} = blogApi;
