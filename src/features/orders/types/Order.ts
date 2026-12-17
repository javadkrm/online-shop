export interface CartApiProduct {
    id: number;
    title: string;
    price: number;
    quantity: number;
    total: number;
    discountPercentage: number;
    discountedTotal: number;
    thumbnail: string;
}

export interface CartApi {
    id: number;
    products: CartApiProduct[];
    total: number;
    discountedTotal: number;
    userId: number;
    totalProducts: number;
    totalQuantity: number;
}

export interface CartsResponse {
    carts: CartApi[];
    total: number;
    skip: number;
    limit: number;
}
