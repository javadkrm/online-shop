import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import { useGetProductsQuery } from "../../services/productsApi";
import "./ProductsManagement.scss";

const PRODUCTS_PER_PAGE = 10;

function ProductsManagement() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const {
        currentData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetProductsQuery({
        page,
        limit: PRODUCTS_PER_PAGE,
    });

    const products = currentData?.products ?? [];
    const totalPages = Math.max(
        1,
        Math.ceil((currentData?.total ?? 0) / PRODUCTS_PER_PAGE)
    );
    const isInitialLoading = isLoading || (isFetching && !currentData);

    useEffect(() => {
        if (currentData && page > totalPages) {
            setPage(totalPages);
        }
    }, [currentData, page, totalPages]);

    return (
        <section className="products-management">
            <div className="products-management__header">
                <div className="products-management__heading">
                    <p>Shop Management</p>
                    <h1>Products</h1>
                    <span>
                        {currentData?.total !== undefined
                            ? `${currentData.total} products in your catalog`
                            : "Manage your product catalog"}
                    </span>
                </div>

                <button
                    type="button"
                    className="products-management__add-button"
                    onClick={() => navigate("/panel/products/add")}
                >
                    <span aria-hidden="true">+</span>
                    Add Product
                </button>
            </div>

            {isInitialLoading && (
                <div className="products-management__status" role="status">
                    <div className="products-management__spinner" aria-hidden="true" />
                    <strong>Loading products</strong>
                    <span>Please wait while we fetch your catalog.</span>
                </div>
            )}

            {!isInitialLoading && isError && (
                <div className="products-management__status products-management__status--error" role="alert">
                    <span className="products-management__status-icon" aria-hidden="true">!</span>
                    <strong>Unable to load products</strong>
                    <span>{getApiErrorMessage(error).message}</span>
                    <button
                        type="button"
                        className="products-management__retry"
                        onClick={() => void refetch()}
                    >
                        Try again
                    </button>
                </div>
            )}

            {!isInitialLoading && !isError && products.length === 0 && (
                <div className="products-management__status" role="status">
                    <span className="products-management__status-icon" aria-hidden="true">0</span>
                    <strong>No products found</strong>
                    <span>Your catalog is empty. Add your first product to get started.</span>
                </div>
            )}

            {!isInitialLoading && !isError && products.length > 0 && (
                <>
                    <div className="products-management__table-wrapper">
                        <table className="products-management__table">
                            <thead>
                                <tr>
                                    <th scope="col">Product</th>
                                    <th scope="col">Category</th>
                                    <th scope="col">Price</th>
                                    <th scope="col" className="products-management__actions-heading">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            <div className="products-management__product">
                                                {product.thumbnail || product.images[0] ? (
                                                    <img
                                                        src={
                                                            product.thumbnail ||
                                                            product.images[0]
                                                        }
                                                        alt={product.title}
                                                        width={56}
                                                        height={56}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <span className="products-management__image-placeholder" aria-hidden="true">
                                                        {product.title.charAt(0).toUpperCase()}
                                                    </span>
                                                )}
                                                <div>
                                                    <strong>{product.title}</strong>
                                                    <span>#{product.id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="products-management__category">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td>
                                            <strong className="products-management__price">
                                                ${product.price.toFixed(2)}
                                            </strong>
                                        </td>
                                        <td>
                                            <div className="products-management__actions">
                                                <button
                                                    type="button"
                                                    className="products-management__action products-management__action--edit"
                                                    onClick={() =>
                                                        navigate(`/panel/products/${product.id}/edit`)
                                                    }
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="products-management__action products-management__action--delete"
                                                    disabled
                                                    title="Delete is available in the next step"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="products-management__footer">
                        <span aria-live="polite">
                            Page {page} of {totalPages}
                            {isFetching && " · Updating..."}
                        </span>

                        <nav aria-label="Products pagination">
                            <ul className="products-management__pagination">
                                <li className={page === 1 ? "is-disabled" : ""}>
                                    <button
                                        type="button"
                                        disabled={page === 1 || isFetching}
                                        onClick={() => setPage((current) => current - 1)}
                                    >
                                        Previous
                                    </button>
                                </li>
                                <li className={page === totalPages ? "is-disabled" : ""}>
                                    <button
                                        type="button"
                                        disabled={page === totalPages || isFetching}
                                        onClick={() => setPage((current) => current + 1)}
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

export default ProductsManagement;
