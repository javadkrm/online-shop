import { baseApi } from "../../../services/api/baseApi";
import type {
    Category,
    CreateProductRequest,
    DeleteProductResponse,
    Product,
    ProductsResponse,
    UpdateProductRequest,
} from "../types/Product";

function getProductListTags(result?: ProductsResponse) {
    return [
        { type: "Products" as const, id: "LIST" },
        ...(result?.products.map(({ id }) => ({
            type: "Product" as const,
            id,
        })) ?? []),
    ];
}

export const productsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getProducts: builder.query<
            ProductsResponse,
            { page: number; limit: number; category?: string }
        >({
            query: ({ page, limit, category }) => ({
                url: category
                    ? `products/category/${category}`
                    : "products",
                params: {
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
            providesTags: (result) => getProductListTags(result),
        }),

        searchProducts: builder.query<
            ProductsResponse,
            { query: string; page: number; limit: number }
        >({
            query: ({ query, page, limit }) => ({
                url: "products/search",
                params: {
                    q: query,
                    limit,
                    skip: (page - 1) * limit,
                },
            }),
            providesTags: (result) => getProductListTags(result),
        }),

        getProductById: builder.query<Product, number>({
            query: (id) => `products/${id}`,
            providesTags: (_result, _error, id) => [
                { type: "Product", id },
            ],
        }),

        addProduct: builder.mutation<Product, CreateProductRequest>({
            query: (newProduct) => ({
                url: "products/add",
                method: "POST",
                body: newProduct,
            }),
            invalidatesTags: (_result, error) =>
                error ? [] : [{ type: "Products", id: "LIST" }],
        }),

        deleteProduct: builder.mutation<DeleteProductResponse, number>({
            query: (id) => ({
                url: `products/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, error, id) => error
                ? []
                : [
                    { type: "Product", id },
                    { type: "Products", id: "LIST" },
                ],
        }),

        editProduct: builder.mutation<Product, UpdateProductRequest>({
            query: ({ id, ...updatedProduct }) => ({
                url: `products/${id}`,
                method: "PUT",
                body: updatedProduct,
            }),
            invalidatesTags: (_result, error, { id }) => error
                ? []
                : [
                    { type: "Product", id },
                    { type: "Products", id: "LIST" },
                ],
        }),

        getCategories: builder.query<Category[], void>({
            query: () => "products/categories",
            providesTags: ["Categories"],
        }),
    }),
});

export const {
    useGetProductsQuery,
    useGetProductByIdQuery,
    useAddProductMutation,
    useDeleteProductMutation,
    useEditProductMutation,
    useGetCategoriesQuery,
    useSearchProductsQuery,
} = productsApi;
