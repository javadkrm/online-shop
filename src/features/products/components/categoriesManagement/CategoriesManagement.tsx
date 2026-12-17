import { useMemo, useState } from "react";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import { useGetCategoriesQuery } from "../../services/productsApi";
import "./CategoriesManagement.scss";

function CategoriesManagement() {
    const [searchTerm, setSearchTerm] = useState("");
    const {
        data: categories,
        isLoading,
        isError,
        error,
        refetch,
    } = useGetCategoriesQuery();

    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    const filteredCategories = useMemo(
        () =>
            categories?.filter((category) =>
                category.name.toLowerCase().includes(normalizedSearchTerm) ||
                category.slug.toLowerCase().includes(normalizedSearchTerm)
            ) ?? [],
        [categories, normalizedSearchTerm]
    );

    return (
        <section className="categories-management">
            <div className="categories-management__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Categories</h1>
                    <span>Browse the categories available in your catalog.</span>
                </div>
            </div>

            {isLoading && (
                <div
                    className="categories-management__status"
                    role="status"
                >
                    <div
                        className="spinner-border text-primary"
                        aria-hidden="true"
                    />
                    <strong>Loading categories</strong>
                    <span>Please wait while we fetch the category list.</span>
                </div>
            )}

            {!isLoading && isError && (
                <div
                    className="categories-management__status categories-management__status--error"
                    role="alert"
                >
                    <span
                        className="categories-management__status-icon"
                        aria-hidden="true"
                    >
                        !
                    </span>
                    <strong>Unable to load categories</strong>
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

            {!isLoading && !isError && categories?.length === 0 && (
                <div
                    className="categories-management__status"
                    role="status"
                >
                    <span
                        className="categories-management__status-icon"
                        aria-hidden="true"
                    >
                        0
                    </span>
                    <strong>No categories found</strong>
                    <span>There are no categories to display right now.</span>
                </div>
            )}

            {!isLoading &&
                !isError &&
                categories &&
                categories.length > 0 && (
                    <>
                        <div className="categories-management__search">
                            <label
                                htmlFor="categories-search"
                                className="form-label"
                            >
                                Search categories
                            </label>
                            <input
                                id="categories-search"
                                type="search"
                                className="form-control"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search by name or slug..."
                            />
                        </div>

                        {filteredCategories.length === 0 ? (
                            <div
                                className="categories-management__status categories-management__status--search"
                                role="status"
                            >
                                <span
                                    className="categories-management__status-icon"
                                    aria-hidden="true"
                                >
                                    ?
                                </span>
                                <strong>No matching categories</strong>
                                <span>
                                    No category matches "{searchTerm.trim()}".
                                </span>
                            </div>
                        ) : (
                            <div className="table-responsive categories-management__table-wrapper">
                                <table className="table table-striped table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th scope="col">Name</th>
                                            <th scope="col">Slug</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCategories.map((category) => (
                                            <tr key={category.slug}>
                                                <td>{category.name}</td>
                                                <td>
                                                    <code>{category.slug}</code>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
        </section>
    );
}

export default CategoriesManagement;
