import { createApi } from "@reduxjs/toolkit/query/react";
import { createApiBaseQuery } from "./apiBaseQuery";

export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: createApiBaseQuery("https://dummyjson.com/"),
    tagTypes: [
        "Products",
        "Product",
        "Categories",
        "Carts",
        "Cart",
        "Users",
        "User",
        "BlogPosts",
        "BlogPost",
        "BlogComments",
        "Comments",
        "Comment",
    ],
    endpoints: () => ({}),
});
