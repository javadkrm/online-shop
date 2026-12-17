import { useMemo } from "react";
import { getApiErrorMessage } from "../../services/api/apiErrorHandler";
import {
    useGetCategoriesQuery,
    useGetProductsQuery,
} from "../products/services/productsApi";
import { useGetCartsQuery } from "../orders/services/ordersApi";
import type { Category, Product } from "../products/types/Product";
import type { CartApi } from "../orders/types/Order";
import "./Dashboard.scss";

const CHART_COLORS = [
    "#0284c7",
    "#06b6d4",
    "#8b5cf6",
    "#f59e0b",
    "#10b981",
    "#ef4444",
    "#ec4899",
    "#64748b",
    "#14b8a6",
];

interface CategoryChartItem {
    label: string;
    count: number;
    color: string;
}

interface DashboardErrorProps {
    message: string;
    onRetry: () => void;
}

function DashboardError({ message, onRetry }: DashboardErrorProps) {
    return (
        <div className="dashboard__error" role="alert">
            <span aria-hidden="true">!</span>
            <p>{message}</p>
            <button type="button" onClick={onRetry}>
                Try again
            </button>
        </div>
    );
}

function getCategoryName(
    categoryKey: string,
    categories: Category[]
): string {
    return categories.find((category) =>
        category.slug === categoryKey
    )?.name ?? categoryKey;
}

function getCategoryChartData(
    products: Product[],
    categories: Category[]
): CategoryChartItem[] {
    const counts = new Map<string, number>();

    products.forEach((product) => {
        counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    });

    const sortedItems = Array.from(counts.entries())
        .map(([category, count]) => ({
            label: getCategoryName(category, categories),
            count,
        }))
        .sort((first, second) => second.count - first.count);

    const visibleItems = sortedItems.slice(0, 8);
    const otherCount = sortedItems
        .slice(8)
        .reduce((total, item) => total + item.count, 0);

    if (otherCount > 0) {
        visibleItems.push({ label: "Other", count: otherCount });
    }

    return visibleItems.map((item, index) => ({
        ...item,
        color: CHART_COLORS[index % CHART_COLORS.length],
    }));
}

function buildDonutGradient(data: CategoryChartItem[]): string {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    let currentPercentage = 0;

    const segments = data.map((item) => {
        const start = currentPercentage;
        currentPercentage += (item.count / total) * 100;
        return `${item.color} ${start}% ${currentPercentage}%`;
    });

    return `conic-gradient(${segments.join(", ")})`;
}

function DonutChart({ data }: { data: CategoryChartItem[] }) {
    const total = data.reduce((sum, item) => sum + item.count, 0);

    return (
        <div className="dashboard__donut-layout">
            <div
                className="dashboard__donut"
                style={{ background: buildDonutGradient(data) }}
                role="img"
                aria-label="Product distribution by category"
            >
                <div className="dashboard__donut-center">
                    <strong>{total}</strong>
                    <span>Products</span>
                </div>
            </div>

            <div className="dashboard__legend">
                {data.map((item) => (
                    <div className="dashboard__legend-item" key={item.label}>
                        <span
                            className="dashboard__legend-dot"
                            style={{ background: item.color }}
                            aria-hidden="true"
                        />
                        <span>{item.label}</span>
                        <strong>{item.count}</strong>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BarChart({ data }: { data: CategoryChartItem[] }) {
    const maxCount = Math.max(...data.map((item) => item.count), 1);

    return (
        <div
            className="dashboard__bar-chart"
            role="img"
            aria-label="Product count by category"
        >
            {data.map((item) => (
                <div className="dashboard__bar-row" key={item.label}>
                    <span>{item.label}</span>
                    <div className="dashboard__bar-track">
                        <div
                            className="dashboard__bar"
                            style={{
                                width: `${(item.count / maxCount) * 100}%`,
                                background: item.color,
                            }}
                        />
                    </div>
                    <strong>{item.count}</strong>
                </div>
            ))}
        </div>
    );
}

function Dashboard() {
    const {
        currentData: productsData,
        isLoading: isProductsLoading,
        isFetching: isProductsFetching,
        isError: isProductsError,
        error: productsError,
        refetch: refetchProducts,
    } = useGetProductsQuery({
        page: 1,
        limit: 0,
    });

    const {
        data: categories,
        isLoading: isCategoriesLoading,
        isError: isCategoriesError,
        error: categoriesError,
        refetch: refetchCategories,
    } = useGetCategoriesQuery();

    const {
        currentData: cartsData,
        isLoading: isCartsLoading,
        isFetching: isCartsFetching,
        isError: isCartsError,
        error: cartsError,
        refetch: refetchCarts,
    } = useGetCartsQuery({
        limit: 5,
        skip: 0,
    });

    const products = productsData?.products ?? [];
    const categoryItems = categories ?? [];
    const carts = cartsData?.carts ?? [];
    const isProductsInitialLoading =
        isProductsLoading || (isProductsFetching && !productsData);
    const isCartsInitialLoading =
        isCartsLoading || (isCartsFetching && !cartsData);

    const categoryChartData = useMemo(
        () => getCategoryChartData(products, categoryItems),
        [products, categoryItems]
    );

    const recentProducts = useMemo(() => {
        const datedProducts = products
            .map((product) => ({
                product,
                createdAt: Date.parse(product.meta.createdAt),
            }))
            .filter(({ createdAt }) => !Number.isNaN(createdAt))
            .sort((first, second) => second.createdAt - first.createdAt);

        if (datedProducts.length === products.length) {
            return datedProducts
                .map(({ product }) => product)
                .slice(0, 5);
        }

        if (datedProducts.length === 0) {
            return products
                .slice()
                .sort((first, second) => second.id - first.id)
                .slice(0, 5);
        }

        const withoutValidDate = products.filter((product) =>
            Number.isNaN(Date.parse(product.meta.createdAt))
        );

        return [
            ...datedProducts.map(({ product }) => product),
            ...withoutValidDate,
        ].slice(0, 5);
    }, [products]);

    const recentCarts = useMemo(
        () =>
            carts
                .slice()
                .sort((first, second) => second.id - first.id)
                .slice(0, 5),
        [carts]
    );

    const summaryCards = [
        {
            label: "Total Products",
            value: productsData?.total,
            isLoading: isProductsInitialLoading,
            isError: isProductsError,
            error: productsError,
            onRetry: () => void refetchProducts(),
        },
        {
            label: "Total Categories",
            value: categories?.length,
            isLoading: isCategoriesLoading,
            isError: isCategoriesError,
            error: categoriesError,
            onRetry: () => void refetchCategories(),
        },
        {
            label: "Total Sample Carts",
            value: cartsData?.total,
            isLoading: isCartsInitialLoading,
            isError: isCartsError,
            error: cartsError,
            onRetry: () => void refetchCarts(),
        },
    ];

    return (
        <section className="dashboard">
            <div className="dashboard__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Dashboard</h1>
                    <span>Overview of products, categories and sample carts.</span>
                </div>
            </div>

            <div className="dashboard__summary-grid">
                {summaryCards.map((card, index) => (
                    <article className="dashboard__summary-card" key={card.label}>
                        <div className="dashboard__summary-icon" aria-hidden="true">
                            {index + 1}
                        </div>
                        <div>
                            <span>{card.label}</span>
                            {card.isLoading ? (
                                <strong>Loading...</strong>
                            ) : card.isError ? (
                                <div className="dashboard__summary-error">
                                    <strong>Unavailable</strong>
                                    <button
                                        type="button"
                                        onClick={card.onRetry}
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : (
                                <strong>{card.value ?? 0}</strong>
                            )}
                        </div>
                    </article>
                ))}
            </div>

            <div className="dashboard__chart-grid">
                <article className="dashboard__panel">
                    <div className="dashboard__panel-heading">
                        <div>
                            <p>Distribution</p>
                            <h2>Products by Category</h2>
                        </div>
                    </div>

                    {isProductsInitialLoading ? (
                        <div className="dashboard__section-loading" role="status">
                            Loading product data...
                        </div>
                    ) : isProductsError ? (
                        <DashboardError
                            message={getApiErrorMessage(productsError).message}
                            onRetry={() => void refetchProducts()}
                        />
                    ) : categoryChartData.length === 0 ? (
                        <div className="dashboard__empty">
                            No product category data available.
                        </div>
                    ) : (
                        <DonutChart data={categoryChartData} />
                    )}
                </article>

                <article className="dashboard__panel">
                    <div className="dashboard__panel-heading">
                        <div>
                            <p>Overview</p>
                            <h2>Products Overview</h2>
                        </div>
                    </div>

                    {isProductsInitialLoading ? (
                        <div className="dashboard__section-loading" role="status">
                            Loading product data...
                        </div>
                    ) : isProductsError ? (
                        <DashboardError
                            message={getApiErrorMessage(productsError).message}
                            onRetry={() => void refetchProducts()}
                        />
                    ) : categoryChartData.length === 0 ? (
                        <div className="dashboard__empty">
                            No product category data available.
                        </div>
                    ) : (
                        <BarChart data={categoryChartData} />
                    )}
                </article>
            </div>

            <div className="dashboard__content-grid">
                <article className="dashboard__panel">
                    <div className="dashboard__panel-heading">
                        <div>
                            <p>Latest Data</p>
                            <h2>Recent Products</h2>
                        </div>
                    </div>

                    {isProductsInitialLoading ? (
                        <div className="dashboard__section-loading" role="status">
                            Loading products...
                        </div>
                    ) : isProductsError ? (
                        <DashboardError
                            message={getApiErrorMessage(productsError).message}
                            onRetry={() => void refetchProducts()}
                        />
                    ) : recentProducts.length === 0 ? (
                        <div className="dashboard__empty">
                            No recent products available.
                        </div>
                    ) : (
                        <div className="dashboard__recent-list">
                            {recentProducts.map((product) => (
                                <div
                                    className="dashboard__recent-product"
                                    key={product.id}
                                >
                                    {product.thumbnail ? (
                                        <img
                                            src={product.thumbnail}
                                            alt={product.title}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <span aria-hidden="true">
                                            {product.title.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                    <div>
                                        <strong>{product.title}</strong>
                                        <span>
                                            {getCategoryName(
                                                product.category,
                                                categoryItems
                                            )}
                                        </span>
                                    </div>
                                    <strong>${product.price.toFixed(2)}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </article>

                <article className="dashboard__panel">
                    <div className="dashboard__panel-heading">
                        <div>
                            <p>Sample Data</p>
                            <h2>Sample Carts</h2>
                        </div>
                    </div>

                    <p className="dashboard__sample-note">
                        These records are sample DummyJSON Carts, not real orders.
                    </p>

                    {isCartsInitialLoading ? (
                        <div className="dashboard__section-loading" role="status">
                            Loading carts...
                        </div>
                    ) : isCartsError ? (
                        <DashboardError
                            message={getApiErrorMessage(cartsError).message}
                            onRetry={() => void refetchCarts()}
                        />
                    ) : recentCarts.length === 0 ? (
                        <div className="dashboard__empty">
                            No recent carts available.
                        </div>
                    ) : (
                        <div className="dashboard__recent-list">
                            {recentCarts.map((cart: CartApi) => (
                                <div
                                    className="dashboard__recent-cart"
                                    key={cart.id}
                                >
                                    <div>
                                        <strong>Cart #{cart.id}</strong>
                                        <span>User ID: {cart.userId}</span>
                                    </div>
                                    <strong>${cart.total.toFixed(2)}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </article>
            </div>
        </section>
    );
}

export default Dashboard;
