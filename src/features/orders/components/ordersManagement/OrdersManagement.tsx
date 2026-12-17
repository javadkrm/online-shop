import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import { useGetCartsQuery } from "../../services/ordersApi";
import "./OrdersManagement.scss";

const CARTS_PER_PAGE = 10;

function OrdersManagement() {
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const {
        currentData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetCartsQuery({
        limit: CARTS_PER_PAGE,
        skip: (page - 1) * CARTS_PER_PAGE,
    });

    const carts = currentData?.carts ?? [];
    const totalPages = Math.max(
        1,
        Math.ceil((currentData?.total ?? 0) / CARTS_PER_PAGE)
    );
    const displayedPage = Math.min(page, totalPages);
    const isInitialLoading = isLoading || (isFetching && !currentData);
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    const filteredCarts = useMemo(
        () =>
            carts.filter((cart) =>
                String(cart.id).includes(normalizedSearchTerm) ||
                String(cart.userId).includes(normalizedSearchTerm)
            ),
        [carts, normalizedSearchTerm]
    );

    useEffect(() => {
        if (currentData && page > totalPages) {
            setPage(totalPages);
        }
    }, [currentData, page, totalPages]);

    return (
        <section className="orders-management">
            <div className="orders-management__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Orders</h1>
                    <span>Review sample cart records from DummyJSON.</span>
                </div>
            </div>

            <div
                className="orders-management__notice"
                role="note"
            >
                These records are sample DummyJSON Carts and are not real orders.
            </div>

            {isInitialLoading && (
                <div
                    className="orders-management__status"
                    role="status"
                >
                    <div
                        className="spinner-border text-primary"
                        aria-hidden="true"
                    />
                    <strong>Loading orders</strong>
                    <span>Please wait while we fetch the cart records.</span>
                </div>
            )}

            {!isInitialLoading && isError && (
                <div
                    className="orders-management__status orders-management__status--error"
                    role="alert"
                >
                    <span
                        className="orders-management__status-icon"
                        aria-hidden="true"
                    >
                        !
                    </span>
                    <strong>Unable to load orders</strong>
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
                currentData.carts.length === 0 && (
                    <div
                        className="orders-management__status"
                        role="status"
                    >
                        <span
                            className="orders-management__status-icon"
                            aria-hidden="true"
                        >
                            0
                        </span>
                        <strong>No orders found</strong>
                        <span>There are no cart records to display right now.</span>
                    </div>
                )}

            {!isInitialLoading &&
                !isError &&
                currentData &&
                currentData.carts.length > 0 && (
                    <>
                        <div className="orders-management__search">
                            <label
                                htmlFor="orders-search"
                                className="form-label"
                            >
                                Search carts
                            </label>
                            <input
                                id="orders-search"
                                type="search"
                                className="form-control"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search current page..."
                            />
                        </div>

                        {filteredCarts.length === 0 ? (
                            <div
                                className="orders-management__status orders-management__status--search"
                                role="status"
                            >
                                <span
                                    className="orders-management__status-icon"
                                    aria-hidden="true"
                                >
                                    ?
                                </span>
                                <strong>No matching carts</strong>
                                <span>
                                    No cart matches "{searchTerm.trim()}".
                                </span>
                            </div>
                        ) : (
                            <div className="table-responsive orders-management__table-wrapper">
                                <table className="table table-striped table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th scope="col">Cart ID</th>
                                            <th scope="col">User ID</th>
                                            <th scope="col">Total Products</th>
                                            <th scope="col">Total Quantity</th>
                                            <th scope="col">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCarts.map((cart) => (
                                            <tr key={cart.id}>
                                                <td>#{cart.id}</td>
                                                <td>{cart.userId}</td>
                                                <td>{cart.totalProducts}</td>
                                                <td>{cart.totalQuantity}</td>
                                                <td>
                                                    <strong>
                                                        ${cart.total.toFixed(2)}
                                                    </strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="orders-management__footer">
                            <span aria-live="polite">
                                Page {displayedPage} of {totalPages}
                                {isFetching && " · Updating..."}
                            </span>

                            <nav aria-label="Carts pagination">
                                <ul className="orders-management__pagination">
                                    <li className={displayedPage === 1 ? "is-disabled" : ""}>
                                        <button
                                            type="button"
                                            disabled={displayedPage === 1 || isFetching}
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

export default OrdersManagement;
