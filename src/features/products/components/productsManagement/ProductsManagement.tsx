import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../../../app/hooks";
import { addToast } from "../../../feedback/feedbackSlice";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import {
    useDeleteProductMutation,
    useGetProductsQuery,
    useSearchProductsQuery,
} from "../../services/productsApi";
import type { Product } from "../../types/Product";
import "./ProductsManagement.scss";

const PRODUCTS_PER_PAGE = 10;

function ProductsManagement() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [searchParams] = useSearchParams();
    const searchTerm = searchParams.get("search")?.trim() ?? "";
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deletingProductId, setDeletingProductId] = useState<number | null>(null);
    const deleteRequestInProgress = useRef(false);
    const isSearchDebouncing = searchTerm !== debouncedSearch;
    const productsQuery = useGetProductsQuery(
        {
            page,
            limit: PRODUCTS_PER_PAGE,
        },
        {
            skip: isSearchDebouncing || searchTerm.length > 0,
        }
    );
    const searchQuery = useSearchProductsQuery(
        {
            query: debouncedSearch,
            page,
            limit: PRODUCTS_PER_PAGE,
        },
        {
            skip:
                isSearchDebouncing ||
                searchTerm.length === 0 ||
                debouncedSearch.length === 0,
        }
    );
    const activeQuery = searchTerm.length > 0 ? searchQuery : productsQuery;
    const {
        currentData: queryCurrentData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = activeQuery;
    const currentData = isSearchDebouncing ? undefined : queryCurrentData;
    const [deleteProduct, { isLoading: isDeleteLoading }] =
        useDeleteProductMutation();

    const products = currentData?.products ?? [];
    const totalPages = Math.max(
        1,
        Math.ceil((currentData?.total ?? 0) / PRODUCTS_PER_PAGE)
    );
    const isInitialLoading =
        isSearchDebouncing ||
        isLoading ||
        (isFetching && !currentData);
    const isDeleting = deletingProductId !== null || isDeleteLoading;

    useEffect(() => {
        setPage(1);

        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        if (currentData && page > totalPages) {
            setPage(totalPages);
        }
    }, [currentData, page, totalPages]);

    const handleDeleteRequest = (product: Product) => {
        setDeleteError(null);
        setProductToDelete(product);
    };

    const handleCancelDelete = () => {
        if (isDeleting) return;

        setProductToDelete(null);
        setDeleteError(null);
    };

    const handleConfirmDelete = async () => {
        if (
            !productToDelete ||
            isDeleting ||
            deleteRequestInProgress.current
        ) {
            return;
        }

        deleteRequestInProgress.current = true;
        setDeleteError(null);
        setDeletingProductId(productToDelete.id);

        try {
            await deleteProduct(productToDelete.id).unwrap();
            dispatch(addToast({
                id: `product-deleted-${Date.now()}`,
                type: "success",
                message: `${productToDelete.title} was deleted in the demo environment. Changes are not permanent.`,
            }));
            setProductToDelete(null);
        } catch (error) {
            setDeleteError(getApiErrorMessage(error).message);
        } finally {
            deleteRequestInProgress.current = false;
            setDeletingProductId(null);
        }
    };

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
                                                    disabled={
                                                        deletingProductId === product.id
                                                    }
                                                    onClick={() => handleDeleteRequest(product)}
                                                >
                                                    {deletingProductId === product.id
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

            {productToDelete && (
                <div
                    className="products-management__dialog-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-product-dialog-title"
                    aria-describedby="delete-product-dialog-description"
                >
                    <div className="products-management__dialog">
                        <div className="products-management__dialog-content">
                            <div className="products-management__dialog-header">
                                <span
                                    className="products-management__dialog-icon"
                                    aria-hidden="true"
                                >
                                    !
                                </span>
                                <h2
                                    id="delete-product-dialog-title"
                                >
                                    Delete Product
                                </h2>
                            </div>

                            <div className="products-management__dialog-body">
                                <p id="delete-product-dialog-description">
                                    Are you sure you want to delete{" "}
                                    <strong>{productToDelete.title}</strong>?
                                </p>

                                {deleteError && (
                                    <div
                                        className="products-management__dialog-error"
                                        role="alert"
                                    >
                                        {deleteError}
                                    </div>
                                )}
                            </div>

                            <div className="products-management__dialog-actions">
                                <button
                                    type="button"
                                    className="products-management__dialog-cancel"
                                    disabled={isDeleting}
                                    onClick={handleCancelDelete}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="products-management__dialog-confirm"
                                    disabled={isDeleting}
                                    onClick={() => void handleConfirmDelete()}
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
        </section>
    );
}

export default ProductsManagement;
