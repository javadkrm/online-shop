import { baseApi } from "../../../services/api/baseApi";

import type {
    BlogComment,
    BlogPost,
    BlogResponse,
} from "../types/blogType";

export const blogApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getPosts: builder.query<BlogResponse, { page: number; limit: number }>({
            query: ({ page, limit }) => ({
                url: "posts",
                params: {
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
            providesTags: (result) => [
                { type: "BlogPosts", id: "LIST" },
                ...(result?.posts.map(({ id }) => ({
                    type: "BlogPost" as const,
                    id,
                })) ?? []),
            ],
        }),

        getPostById: builder.query<BlogPost, number>({
            query: (id) => `posts/${id}`,
            providesTags: (_result, _error, id) => [
                { type: "BlogPost", id },
            ],
        }),

        getPostComments: builder.query<
            {
                comments: BlogComment[];
                total: number;
                skip: number;
                limit: number;
            },
            number
        >({
            query: (id) => `posts/${id}/comments`,
            providesTags: (_result, _error, id) => [
                { type: "BlogComments", id },
            ],
        }),
    }),
});

export const {
    useGetPostsQuery,
    useGetPostByIdQuery,
    useGetPostCommentsQuery,
} = blogApi;
