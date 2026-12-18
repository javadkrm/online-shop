import { baseApi } from "../../../services/api/baseApi";
import type {
    Comment,
    CommentsResponse,
    DeleteCommentResponse,
    GetCommentsArgs,
    GetCommentsByPostArgs,
} from "../types/Comment";

function getCommentListTags(result?: CommentsResponse) {
    return [
        { type: "Comments" as const, id: "LIST" },
        ...(result?.comments.map(({ id }) => ({
            type: "Comment" as const,
            id,
        })) ?? []),
    ];
}

export const commentsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getComments: builder.query<CommentsResponse, GetCommentsArgs>({
            query: ({ page, limit }) => ({
                url: "comments",
                params: {
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
            providesTags: (result) => getCommentListTags(result),
        }),

        getAllComments: builder.query<CommentsResponse, void>({
            query: () => ({
                url: "comments",
                params: {
                    limit: 0,
                },
            }),
            providesTags: (result) => getCommentListTags(result),
        }),

        getCommentsByPostId: builder.query<
            CommentsResponse,
            GetCommentsByPostArgs
        >({
            query: ({ postId, page, limit }) => ({
                url: `comments/post/${postId}`,
                params: {
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
            providesTags: (result, _error, { postId }) => [
                { type: "Comments", id: `POST-${postId}` },
                ...(result?.comments.map(({ id }) => ({
                    type: "Comment" as const,
                    id,
                })) ?? []),
            ],
        }),

        getCommentById: builder.query<Comment, number>({
            query: (id) => `comments/${id}`,
            providesTags: (_result, _error, id) => [
                { type: "Comment", id },
            ],
        }),

        deleteComment: builder.mutation<DeleteCommentResponse, number>({
            query: (id) => ({
                url: `comments/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, error, id) =>
                error
                    ? []
                    : [
                        { type: "Comment", id },
                        { type: "Comments" },
                    ],
        }),
    }),
});

export const {
    useGetCommentsQuery,
    useGetAllCommentsQuery,
    useGetCommentsByPostIdQuery,
    useGetCommentByIdQuery,
    useDeleteCommentMutation,
} = commentsApi;
