import { baseApi } from "../../../services/api/baseApi";
import type {
    CartApi,
    CartsResponse,
} from "../types/Order";

function getCartListTags(result?: CartsResponse) {
    return [
        { type: "Carts" as const, id: "LIST" },
        ...(result?.carts.map(({ id }) => ({
            type: "Cart" as const,
            id,
        })) ?? []),
    ];
}

export const ordersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getCarts: builder.query<
            CartsResponse,
            { limit: number; skip: number }
        >({
            query: ({ limit, skip }) => ({
                url: "carts",
                params: {
                    limit,
                    skip,
                },
            }),
            providesTags: (result) => getCartListTags(result),
        }),

        getCartById: builder.query<CartApi, number>({
            query: (id) => `carts/${id}`,
            providesTags: (_result, _error, id) => [
                { type: "Cart", id },
            ],
        }),

        getCartsByUser: builder.query<CartsResponse, number>({
            query: (userId) => `carts/user/${userId}`,
            providesTags: (result) => getCartListTags(result),
        }),
    }),
});

export const {
    useGetCartsQuery,
    useGetCartByIdQuery,
    useGetCartsByUserQuery,
} = ordersApi;
