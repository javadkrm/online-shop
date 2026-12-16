import { createApi } from "@reduxjs/toolkit/query/react";
import type { Category, Product } from "../types/Product";
import { createApiBaseQuery } from "../../../services/api/apiBaseQuery";

interface ProductsResponse {
    products: Product[];
    total: number;
    skip: number;
    limit: number;
}

export const productsApi = createApi({
    tagTypes: ["Products"],
    reducerPath: "productsApi",

    baseQuery: createApiBaseQuery("https://dummyjson.com/"),

    endpoints: (builder) => ({


        getProducts: builder.query<
            ProductsResponse,
            {
                page: number;
                limit: number;
                category?: string;
            }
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
            providesTags: ["Products"],
        }),

        searchProducts: builder.query<
            ProductsResponse,
            {
                query: string;
                page: number;
                limit: number;
            }>({
                query: ({ query, page, limit }) => ({
                    url: 'products/search',
                    params: {
                        q: query,
                        limit,
                        skip: (page - 1) * limit,
                    },
                }),
            }),

        getProductById: builder.query<Product, number>({
            query: (id) => `products/${id}`,
            providesTags: ["Products"],
        }),

        addProduct: builder.mutation<Product, Partial<Product>>({
            query: (newProduct) => ({
                url: "products/add",
                method: "POST",
                body: newProduct,
            }),
            invalidatesTags: ["Products"],
        }),

        deleteProduct: builder.mutation<{ id: number }, number>({
            query: (id) => ({
                url: `products/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Products"],
        }),

        editProduct: builder.mutation<Product, Partial<Product> & { id: number }>({
            query: ({ id, ...updatedProduct }) => ({
                url: `products/${id}`,
                method: "PUT",
                body: updatedProduct,
            }),
            invalidatesTags: ["Products"],
        }),
        getCategories: builder.query<Category[], void>({
            query: () => "products/categories",
            providesTags: ["Products"],
        }),
    }),
});

export const { useGetProductsQuery,
    useGetProductByIdQuery,
    useAddProductMutation,
    useDeleteProductMutation,
    useEditProductMutation,
    useGetCategoriesQuery,
    useSearchProductsQuery
 } = productsApi;