import ProductItem from '../productItem/ProductItem'
import './ProductList.css'
import { useGetProductsQuery, useSearchProductsQuery } from '../../services/productsApi'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Categories from '../../categories/Categories'
import { useGetCategoriesQuery } from '../../services/productsApi'
import { getApiErrorMessage } from '../../../../services/api/apiErrorHandler'

const ProductsList = () => {
    const { category } = useParams()
    const { data: categories } = useGetCategoriesQuery()
    const [pagesByCategory, setPagesByCategory] = useState<Record<string, number>>({})
    const [searchPage, setSearchPage] = useState(1)
    const categoryKey = category ?? 'all'
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const currentPage = debouncedSearch.trim()
        ? searchPage
        : pagesByCategory[categoryKey] ?? 1
    const limit = 8


    const productsQuery = useGetProductsQuery(
        {
            page: currentPage,
            limit,
            category,
        },
        {
            refetchOnMountOrArgChange: 30,
            skip: !!debouncedSearch.trim()
        }
    )

    const searchQuery = useSearchProductsQuery(
        { query: debouncedSearch, page: currentPage, limit },
        { skip: !debouncedSearch.trim() }
    )

    const activeQuery = debouncedSearch.trim()
        ? searchQuery
        : productsQuery

    const {
        data,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = activeQuery

    const totalPages = Math.ceil((data?.total ?? 0) / limit) || 1
    const selectedCategoryName = category
        ? categories?.find((item) => item.slug === category)?.name ?? category
        : 'All products'
    const productCountLabel = data
        ? debouncedSearch.trim()
            ? `${data.total} ${data.total === 1 ? 'search result' : 'search results'}`
            : `${data.total} ${data.total === 1 ? 'product' : 'products'}`
        : isError
            ? 'Count unavailable'
            : 'Loading products...'

    const searchInput = (
        <div className="products-search">
            <svg
                className="products-search__icon"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
            >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
            </svg>
            <input
                className="products-search__input"
                type="search"
                aria-label="Search products"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
    )

    const productsToolbar = (
        <div className="products-toolbar">
            {searchInput}
            <div className="products-summary" aria-live="polite">
                <h2 className="products-summary__category">{selectedCategoryName}</h2>
                <p className="products-summary__count">{productCountLabel}</p>
            </div>
        </div>
    )

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm)
        }, 500)

        return () => {
            clearTimeout(timer)
        }
    }, [searchTerm])

    useEffect(() => {
        setSearchPage(1)

        setPagesByCategory((pages) => ({
            ...pages,
            [categoryKey]: 1,
        }))
    }, [debouncedSearch, categoryKey])

    if (isLoading) {
        return (
            <div className="products-container">
                <Categories />
                {productsToolbar}
                <div className="products-grid">
                    {Array.from({ length: limit }).map((_, index) => (
                        <div key={index} className="product-card skeleton-card">
                            <div className="skeleton-image"></div>
                            <div className="product-info">
                                <div className="skeleton-line title-line"></div>
                                <div className="skeleton-line title-line short"></div>
                                <div className="product-footer">
                                    <div className="skeleton-line price-line"></div>
                                    <div className="skeleton-line btn-line"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (isError) {
        const apiError = getApiErrorMessage(error)
        const errorMessage =
            apiError.status === 404
                ? category
                    ? 'The requested category could not be found.'
                    : 'The requested product could not be found.'
                : apiError.message

        return (
            <div className="products-container">
                <Categories />
                {productsToolbar}
                <div className="products-status-container">
                    <div className="status-card error-card">
                        <h3>Unable to load products</h3>
                        <p>{errorMessage}</p>
                        <button className="retry-btn" onClick={refetch}>
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const items = data?.products ?? []

    if (items.length === 0) {
        return (
            <div className="products-container">
                <Categories />
                {productsToolbar}
                <div className="products-status-container">
                    <div className="status-card empty-card">
                        <h3>No products found</h3>
                        <p>There are no products to display right now.</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="products-container">
            <Categories />
            {productsToolbar}

            {isFetching && !isLoading && (
                <p className="fetching-indicator">
                    Updating products...
                </p>
            )}

            <ul className="products-grid">
                {items.map((product) => (
                    <li key={product.id}>
                        <ProductItem product={product} />
                    </li>
                ))}
            </ul>

            <nav className="pagination" aria-label="Product Pagination">
                <button
                    type="button"
                    className="pagination-btn"
                    onClick={() => {
                        if (debouncedSearch.trim()) {
                            setSearchPage((page) => page - 1)
                        } else {
                            setPagesByCategory((pages) => ({
                                ...pages,
                                [categoryKey]: currentPage - 1,
                            }))
                        }
                    }}
                    disabled={currentPage === 1}
                >
                    Previous
                </button>

                <div className="pagination-info">
                    <span className="current-page">{currentPage}</span>
                    {' '}of{' '}
                    <span className="total-pages">{totalPages}</span>
                </div>

                <button
                    type="button"
                    className="pagination-btn"
                    onClick={() => {
                        if (debouncedSearch.trim()) {
                            setSearchPage((page) => page + 1)
                        } else {
                            setPagesByCategory((pages) => ({
                                ...pages,
                                [categoryKey]: currentPage + 1,
                            }))
                        }
                    }}
                    disabled={currentPage === totalPages}
                >
                    Next
                </button>
            </nav>
        </div>
    )
}

export default ProductsList
