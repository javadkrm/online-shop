export interface CommentUser {
    id: number;
    username: string;
    fullName: string;
}

export interface Comment {
    id: number;
    body: string;
    postId: number;
    likes: number;
    user: CommentUser;
}

export interface CommentsResponse {
    comments: Comment[];
    total: number;
    skip: number;
    limit: number;
}

export interface GetCommentsArgs {
    page: number;
    limit: number;
}

export interface GetCommentsByPostArgs {
    postId: number;
    page: number;
    limit: number;
}

export interface DeleteCommentResponse extends Comment {
    isDeleted: true;
    deletedOn: string;
}
