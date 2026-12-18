import { configureStore } from "@reduxjs/toolkit"
import cartSlice from "../features/cart/cartSlice"
import { cartStorageMiddleware } from "../features/cart/services/cartStorageMiddleware"
import feedbackSlice from "../features/feedback/feedbackSlice"
import { authReducer } from "../features/auth/authSlice"
import "../features/products/services/productsApi"
import "../features/blog/services/blogApi"
import "../features/orders/services/ordersApi"
import "../features/users/services/usersApi"
import "../features/comments/services/commentsApi"
import { baseApi } from "../services/api/baseApi"

const store = configureStore({
    reducer: {
        cart: cartSlice,
        [baseApi.reducerPath]: baseApi.reducer,
        feedback: feedbackSlice,
        auth: authReducer
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware()
            .concat(cartStorageMiddleware)
            .concat(baseApi.middleware)
})

export default store
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
