import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import {
    useGetUsersQuery,
    useSearchUsersQuery,
} from "../../services/usersApi";
import "./UsersManagement.scss";

const USERS_PER_PAGE = 10;

function UsersManagement() {
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        setPage(1);

        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const currentSkip = (page - 1) * USERS_PER_PAGE;
    const isSearchMode = debouncedSearch.length > 0;
    const isSearchDebouncing =
        searchTerm.trim() !== debouncedSearch;

    const usersQuery = useGetUsersQuery(
        {
            limit: USERS_PER_PAGE,
            skip: currentSkip,
        },
        {
            skip: isSearchDebouncing || isSearchMode,
        }
    );

    const searchQuery = useSearchUsersQuery(
        {
            query: debouncedSearch,
            limit: USERS_PER_PAGE,
            skip: currentSkip,
        },
        {
            skip: isSearchDebouncing || !isSearchMode,
        }
    );

    const activeQuery = isSearchMode ? searchQuery : usersQuery;
    const {
        currentData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = activeQuery;

    const users = currentData?.users ?? [];
    const totalPages = Math.max(
        1,
        Math.ceil((currentData?.total ?? 0) / USERS_PER_PAGE)
    );
    const isInitialLoading =
        isSearchDebouncing ||
        isLoading ||
        (isFetching && !currentData);
    const isUpdating = isFetching && Boolean(currentData);
    const displayedPage = Math.min(page, totalPages);

    const pageLabel = useMemo(
        () => `Page ${displayedPage} of ${totalPages}`,
        [displayedPage, totalPages]
    );

    useEffect(() => {
        if (currentData && page > totalPages) {
            setPage(totalPages);
        }
    }, [currentData, page, totalPages]);

    return (
        <section className="users-management">
            <div className="users-management__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Users</h1>
                    <span>Browse users from the DummyJSON directory.</span>
                </div>
            </div>

            {isInitialLoading && (
                <div
                    className="users-management__status"
                    role="status"
                >
                    <div
                        className="spinner-border text-primary"
                        aria-hidden="true"
                    />
                    <strong>Loading users</strong>
                    <span>Please wait while we fetch the user list.</span>
                </div>
            )}

            {!isInitialLoading && isError && (
                <div
                    className="users-management__status users-management__status--error"
                    role="alert"
                >
                    <span
                        className="users-management__status-icon"
                        aria-hidden="true"
                    >
                        !
                    </span>
                    <strong>Unable to load users</strong>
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

            {!isInitialLoading && !isError && currentData && (
                <div className="users-management__search">
                    <label
                        htmlFor="users-search"
                        className="form-label"
                    >
                        Search users
                    </label>
                    <input
                        id="users-search"
                        type="search"
                        className="form-control"
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                        placeholder="Search users..."
                    />
                </div>
            )}

            {!isInitialLoading &&
                !isError &&
                currentData &&
                currentData.users.length === 0 && (
                    <div
                        className="users-management__status"
                        role="status"
                    >
                        <span
                            className="users-management__status-icon"
                            aria-hidden="true"
                        >
                            0
                        </span>
                        <strong>
                            {isSearchMode
                                ? "No matching users"
                                : "No users found"}
                        </strong>
                        <span>
                            {isSearchMode
                                ? `No user matches "${debouncedSearch}".`
                                : "There are no users to display right now."}
                        </span>
                    </div>
                )}

            {!isInitialLoading &&
                !isError &&
                currentData &&
                users.length > 0 && (
                    <>
                        <div className="table-responsive users-management__table-wrapper">
                            <table className="table table-striped table-hover align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th scope="col">Image</th>
                                        <th scope="col">Name</th>
                                        <th scope="col">Email</th>
                                        <th scope="col">Phone</th>
                                        <th scope="col">Role</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td>
                                                <img
                                                    className="users-management__avatar"
                                                    src={user.image}
                                                    alt={`${user.firstName} ${user.lastName}`}
                                                    width={48}
                                                    height={48}
                                                    loading="lazy"
                                                />
                                            </td>
                                            <td>
                                                <strong>
                                                    {user.firstName} {user.lastName}
                                                </strong>
                                            </td>
                                            <td>{user.email}</td>
                                            <td>{user.phone}</td>
                                            <td>
                                                <span className="users-management__role">
                                                    {user.role}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="users-management__footer">
                            <span aria-live="polite">
                                {pageLabel}
                                {isUpdating && " · Updating..."}
                            </span>

                            <nav aria-label="Users pagination">
                                <ul className="users-management__pagination">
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
                                                setPage((current) => current - 1)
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
                                                setPage((current) => current + 1)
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
        </section>
    );
}

export default UsersManagement;
