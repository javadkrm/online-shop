import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch } from "../../../../app/hooks";
import { addToast } from "../../../feedback/feedbackSlice";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import {
    useGetAllCommentsQuery,
    useGetCommentsByPostIdQuery,
    useGetCommentsQuery,
    useDeleteCommentMutation,
} from "../../services/commentsApi";
import type { Comment } from "../../types/Comment";
import "./CommentsManagement.scss";

const COMMENTS_LIMIT_OPTIONS = [10, 20, 30];
const DEFAULT_COMMENTS_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 500;

function CommentsManagement() {
    const dispatch = useAppDispatch();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(DEFAULT_COMMENTS_LIMIT);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [postIdInput, setPostIdInput] = useState("");
    const [selectedComment, setSelectedComment] = useState<Comment | null>(
        null
    );
    const [commentToDelete, setCommentToDelete] =
        useState<Comment | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deletingCommentId, setDeletingCommentId] = useState<number | null>(
        null
    );
    const [removedComments, setRemovedComments] = useState<Comment[]>([]);
    const deleteRequestInProgress = useRef(false);

    const trimmedPostId = postIdInput.trim();
    const parsedPostId = Number(trimmedPostId);
    const hasPostIdInput = trimmedPostId.length > 0;
    const isValidPostId =
        hasPostIdInput &&
        Number.isInteger(parsedPostId) &&
        parsedPostId > 0;
    const postId = isValidPostId ? parsedPostId : null;
    const normalizedSearch = debouncedSearch.toLowerCase();
    const isSearchMode = normalizedSearch.length > 0;
    const isSearchDebouncing =
        searchTerm.trim().toLowerCase() !== normalizedSearch;

    useEffect(() => {
        setPage(1);

        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchTerm.trim().toLowerCase());
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        setPage(1);
    }, [limit, postId]);

    const commentsQuery = useGetCommentsQuery(
        {
            page,
            limit,
        },
        {
            skip:
                isSearchDebouncing ||
                isSearchMode ||
                postId !== null,
        }
    );

    const allCommentsQuery = useGetAllCommentsQuery(undefined, {
        skip:
            isSearchDebouncing ||
            !isSearchMode ||
            postId !== null,
    });

    const postCommentsQuery = useGetCommentsByPostIdQuery(
        {
            postId: postId ?? 0,
            page: isSearchMode ? 1 : page,
            limit: isSearchMode ? 0 : limit,
        },
        {
            skip: isSearchDebouncing || postId === null,
        }
    );

    const activeQuery =
        isSearchMode && postId !== null
            ? postCommentsQuery
            : isSearchMode
                ? allCommentsQuery
                : postId !== null
                    ? postCommentsQuery
                    : commentsQuery;

    const {
        currentData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = activeQuery;
    const [deleteComment, { isLoading: isDeleteLoading }] =
        useDeleteCommentMutation();

    const serverComments = currentData?.comments ?? [];
    const removedCommentIds = useMemo(
        () => new Set(removedComments.map((comment) => comment.id)),
        [removedComments]
    );
    const visibleServerComments = useMemo(
        () =>
            serverComments.filter(
                (comment) => !removedCommentIds.has(comment.id)
            ),
        [removedCommentIds, serverComments]
    );
    const filteredComments = useMemo(() => {
        if (!isSearchMode) {
            return visibleServerComments;
        }

        return visibleServerComments.filter((comment) =>
            comment.body.toLowerCase().includes(normalizedSearch) ||
            comment.user.fullName.toLowerCase().includes(normalizedSearch) ||
            comment.user.username.toLowerCase().includes(normalizedSearch)
        );
    }, [isSearchMode, normalizedSearch, visibleServerComments]);

    const removedCommentsInCurrentMode = postId
        ? removedComments.filter((comment) => comment.postId === postId).length
        : removedComments.length;
    const totalComments = isSearchMode
        ? filteredComments.length
        : Math.max(
            0,
            (currentData?.total ?? 0) - removedCommentsInCurrentMode
        );
    const totalPages = Math.max(
        1,
        Math.ceil(totalComments / limit)
    );
    const displayedPage = Math.min(page, totalPages);
    const displayedComments = isSearchMode
        ? filteredComments.slice(
            (displayedPage - 1) * limit,
            displayedPage * limit
        )
        : visibleServerComments;

    const isInitialLoading =
        isSearchDebouncing ||
        isLoading ||
        (isFetching && !currentData);
    const isUpdating = isFetching && Boolean(currentData);
    const isDeleting = deletingCommentId !== null || isDeleteLoading;

    useEffect(() => {
        if (currentData && page > totalPages) {
            setPage(totalPages);
        }
    }, [currentData, page, totalPages]);

    const handleLimitChange = (value: string) => {
        setLimit(Number(value));
        setPage(1);
    };

    const handleDeleteRequest = (comment: Comment) => {
        setDeleteError(null);
        setCommentToDelete(comment);
    };

    const handleCancelDelete = () => {
        if (isDeleting) return;

        setCommentToDelete(null);
        setDeleteError(null);
    };

    const handleConfirmDelete = async () => {
        if (
            !commentToDelete ||
            isDeleting ||
            deleteRequestInProgress.current
        ) {
            return;
        }

        deleteRequestInProgress.current = true;
        setDeleteError(null);
        setDeletingCommentId(commentToDelete.id);

        try {
            await deleteComment(commentToDelete.id).unwrap();
            setRemovedComments((comments) =>
                comments.some((comment) => comment.id === commentToDelete.id)
                    ? comments
                    : [...comments, commentToDelete]
            );
            dispatch(addToast({
                id: `comment-deleted-${Date.now()}`,
                type: "success",
                message: `Comment #${commentToDelete.id} was deleted in the demo environment. Changes are not permanent and the comment may reappear after refresh.`,
            }));
            setCommentToDelete(null);
        } catch (error) {
            const message = getApiErrorMessage(error).message;
            setDeleteError(message);
            dispatch(addToast({
                id: `comment-delete-error-${Date.now()}`,
                type: "error",
                message,
            }));
        } finally {
            deleteRequestInProgress.current = false;
            setDeletingCommentId(null);
        }
    };

    return (
        <section className="comments-management">
            <div className="comments-management__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Comments</h1>
                    <span>
                        {currentData
                            ? `${totalComments} ${
                                isSearchMode
                                    ? "matching comments"
                                    : "comments in the community"
                            }`
                            : "Browse comments from the community"}
                    </span>
                </div>

                {isUpdating && (
                    <span
                        className="comments-management__updating"
                        role="status"
                    >
                        Updating comments...
                    </span>
                )}
            </div>

            <div className="comments-management__controls">
                <div className="comments-management__control">
                    <label
                        htmlFor="comments-search"
                        className="form-label"
                    >
                        Search comments
                    </label>
                    <input
                        id="comments-search"
                        type="search"
                        className="form-control"
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                        placeholder="Search body, author or username..."
                    />
                </div>

                <div className="comments-management__control comments-management__control--post">
                    <label
                        htmlFor="comments-post-id"
                        className="form-label"
                    >
                        Filter by post ID
                    </label>
                    <input
                        id="comments-post-id"
                        type="number"
                        min="1"
                        step="1"
                        className="form-control"
                        value={postIdInput}
                        aria-invalid={
                            hasPostIdInput && !isValidPostId
                        }
                        onChange={(event) =>
                            setPostIdInput(event.target.value)
                        }
                        placeholder="Post ID"
                    />
                    {hasPostIdInput && !isValidPostId && (
                        <span
                            className="comments-management__control-error"
                            role="alert"
                        >
                            Enter a positive post ID.
                        </span>
                    )}
                </div>

                <div className="comments-management__control comments-management__control--limit">
                    <label
                        htmlFor="comments-limit"
                        className="form-label"
                    >
                        Comments per page
                    </label>
                    <select
                        id="comments-limit"
                        className="form-select"
                        value={limit}
                        onChange={(event) =>
                            handleLimitChange(event.target.value)
                        }
                    >
                        {COMMENTS_LIMIT_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {isInitialLoading && (
                <div
                    className="comments-management__status"
                    role="status"
                >
                    <div
                        className="spinner-border text-primary"
                        aria-hidden="true"
                    />
                    <strong>Loading comments</strong>
                    <span>
                        Please wait while we fetch the comment list.
                    </span>
                </div>
            )}

            {!isInitialLoading && isError && (
                <div
                    className="comments-management__status comments-management__status--error"
                    role="alert"
                >
                    <span
                        className="comments-management__status-icon"
                        aria-hidden="true"
                    >
                        !
                    </span>
                    <strong>Unable to load comments</strong>
                    <span>{getApiErrorMessage(error).message}</span>
                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => void refetch()}
                    >
                        Try again
                    </button>
                </div>
            )}

            {!isInitialLoading &&
                !isError &&
                currentData &&
                displayedComments.length === 0 && (
                    <div
                        className="comments-management__status"
                        role="status"
                    >
                        <span
                            className="comments-management__status-icon"
                            aria-hidden="true"
                        >
                            0
                        </span>
                        <strong>
                            {isSearchMode
                                ? "No matching comments"
                                : "No comments found"}
                        </strong>
                        <span>
                            {isSearchMode
                                ? `No comment matches "${debouncedSearch}".`
                                : "There are no comments to display right now."}
                        </span>
                    </div>
                )}

            {!isInitialLoading &&
                !isError &&
                displayedComments.length > 0 && (
                    <>
                        <div className="table-responsive comments-management__table-wrapper">
                            <table className="table table-striped table-hover align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th scope="col">Comment ID</th>
                                        <th scope="col">Author</th>
                                        <th scope="col">Username</th>
                                        <th scope="col">Comment</th>
                                        <th scope="col">Post ID</th>
                                        <th scope="col">Likes</th>
                                        <th
                                            scope="col"
                                            className="comments-management__actions-heading"
                                        >
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedComments.map((comment) => (
                                        <tr key={comment.id}>
                                            <td>
                                                <span className="comments-management__id">
                                                    #{comment.id}
                                                </span>
                                            </td>
                                            <td>
                                                <strong>
                                                    {comment.user.fullName}
                                                </strong>
                                            </td>
                                            <td>
                                                <span className="comments-management__username">
                                                    @{comment.user.username}
                                                </span>
                                            </td>
                                            <td>
                                                <p className="comments-management__body">
                                                    {comment.body}
                                                </p>
                                            </td>
                                            <td>
                                                <span className="comments-management__post-id">
                                                    #{comment.postId}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="comments-management__likes">
                                                    {comment.likes}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="comments-management__actions">
                                                    <button
                                                        type="button"
                                                        className="comments-management__details-button"
                                                        onClick={() =>
                                                            setSelectedComment(
                                                                comment
                                                            )
                                                        }
                                                    >
                                                        View details
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="comments-management__delete-button"
                                                        disabled={
                                                            deletingCommentId ===
                                                            comment.id
                                                        }
                                                        onClick={() =>
                                                            handleDeleteRequest(
                                                                comment
                                                            )
                                                        }
                                                    >
                                                        {deletingCommentId ===
                                                        comment.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="comments-management__footer">
                            <span aria-live="polite">
                                Page {displayedPage} of {totalPages}
                                {isUpdating && " · Updating..."}
                            </span>

                            <nav aria-label="Comments pagination">
                                <ul className="comments-management__pagination">
                                    <li
                                        className={
                                            displayedPage === 1
                                                ? "is-disabled"
                                                : ""
                                        }
                                    >
                                        <button
                                            type="button"
                                            disabled={
                                                displayedPage === 1 ||
                                                isFetching
                                            }
                                            onClick={() =>
                                                setPage((current) =>
                                                    current - 1
                                                )
                                            }
                                        >
                                            Previous
                                        </button>
                                    </li>
                                    <li
                                        className={
                                            displayedPage === totalPages
                                                ? "is-disabled"
                                                : ""
                                        }
                                    >
                                        <button
                                            type="button"
                                            disabled={
                                                displayedPage === totalPages ||
                                                isFetching
                                            }
                                            onClick={() =>
                                                setPage((current) =>
                                                    current + 1
                                                )
                                            }
                                        >
                                            Next
                                        </button>
                                    </li>
                                </ul>
                            </nav>
                        </div>
                    </>
                )}

                {commentToDelete && (
                    <div
                        className="comments-management__dialog-backdrop"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-comment-dialog-title"
                        aria-describedby="delete-comment-dialog-description"
                    >
                        <div className="comments-management__dialog">
                            <div className="comments-management__dialog-content">
                                <div className="comments-management__dialog-header">
                                    <span
                                        className="comments-management__dialog-icon"
                                        aria-hidden="true"
                                    >
                                        !
                                    </span>
                                    <h2 id="delete-comment-dialog-title">
                                        Delete Comment
                                    </h2>
                                </div>

                                <div className="comments-management__dialog-body">
                                    <p id="delete-comment-dialog-description">
                                        Are you sure you want to delete comment{" "}
                                        <strong>#{commentToDelete.id}</strong> by{" "}
                                        <strong>
                                            {commentToDelete.user.fullName}
                                        </strong>
                                        ?
                                    </p>
                                    <p className="comments-management__dialog-note">
                                        DummyJSON simulates deletion. The comment
                                        may reappear after refresh.
                                    </p>

                                    {deleteError && (
                                        <div
                                            className="comments-management__dialog-error"
                                            role="alert"
                                        >
                                            {deleteError}
                                        </div>
                                    )}
                                </div>

                                <div className="comments-management__dialog-actions">
                                    <button
                                        type="button"
                                        className="comments-management__dialog-cancel"
                                        disabled={isDeleting}
                                        onClick={handleCancelDelete}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="comments-management__dialog-confirm"
                                        disabled={isDeleting}
                                        onClick={() =>
                                            void handleConfirmDelete()
                                        }
                                    >
                                        {isDeleting
                                            ? "Deleting..."
                                            : deleteError
                                                ? "Try Again"
                                                : "Confirm Delete"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            {selectedComment && (
                <div
                    className="comments-management__dialog-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="comment-details-title"
                >
                    <div className="comments-management__dialog">
                        <div className="comments-management__dialog-content">
                            <div className="comments-management__dialog-header">
                                <div>
                                    <p>Comment #{selectedComment.id}</p>
                                    <h2 id="comment-details-title">
                                        Comment details
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    className="comments-management__dialog-close"
                                    aria-label="Close comment details"
                                    onClick={() => setSelectedComment(null)}
                                >
                                    ×
                                </button>
                            </div>

                            <div className="comments-management__dialog-body">
                                <dl>
                                    <div>
                                        <dt>Author</dt>
                                        <dd>
                                            {selectedComment.user.fullName}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>Username</dt>
                                        <dd>
                                            @{selectedComment.user.username}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>Post ID</dt>
                                        <dd>#{selectedComment.postId}</dd>
                                    </div>
                                    <div>
                                        <dt>Likes</dt>
                                        <dd>{selectedComment.likes}</dd>
                                    </div>
                                </dl>

                                <div className="comments-management__dialog-message">
                                    <span>Comment</span>
                                    <p>{selectedComment.body}</p>
                                </div>
                            </div>

                            <div className="comments-management__dialog-actions">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setSelectedComment(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default CommentsManagement;
