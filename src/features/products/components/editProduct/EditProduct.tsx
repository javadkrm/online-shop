import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch } from "../../../../app/hooks";
import { addToast } from "../../../feedback/feedbackSlice";
import { getApiErrorMessage } from "../../../../services/api/apiErrorHandler";
import {
    useEditProductMutation,
    useGetProductByIdQuery,
} from "../../services/productsApi";
import type { UpdateProductRequest } from "../../types/Product";
import type { ProductFormValues } from "../../schemas/productSchema";
import ProductForm from "../productForm/ProductForm";

function EditProduct() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { id } = useParams<{ id: string }>();
    const parsedProductId = Number(id);
    const isValidProductId =
        Number.isInteger(parsedProductId) && parsedProductId > 0;
    const productId = isValidProductId ? parsedProductId : 0;
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const {
        currentData: product,
        isLoading,
        isFetching,
        isError,
        error,
    } = useGetProductByIdQuery(productId, {
        skip: !isValidProductId,
    });
    const [editProduct, { isLoading: isUpdating }] =
        useEditProductMutation();

    useEffect(() => {
        setErrorMessage(null);
    }, [productId]);

    const handleSubmit = async (values: ProductFormValues) => {
        setErrorMessage(null);

        const request: UpdateProductRequest = {
            id: productId,
            ...values,
        };

        try {
            await editProduct(request).unwrap();
            dispatch(addToast({
                id: `product-edited-${Date.now()}`,
                type: "success",
                message: "Product updated in the demo environment. Changes are not permanent.",
            }));
            navigate("/panel/products");
        } catch (submitError) {
            setErrorMessage(getApiErrorMessage(submitError).message);
        }
    };

    if (!isValidProductId) {
        return (
            <section className="product-form-page">
                <div className="product-form-page__status product-form-page__status--error" role="alert">
                    <span className="product-form-page__status-icon" aria-hidden="true">!</span>
                    <strong>Invalid product</strong>
                    <span>The product id in the address is invalid.</span>
                </div>
            </section>
        );
    }

    if (isLoading || (isFetching && !product)) {
        return (
            <section className="product-form-page">
                <div className="product-form-page__status" role="status">
                    <div className="product-form-page__spinner" aria-hidden="true" />
                    <strong>Loading product</strong>
                    <span>Please wait while we fetch the product details.</span>
                </div>
            </section>
        );
    }

    if (isError) {
        return (
            <section className="product-form-page">
                <div className="product-form-page__status product-form-page__status--error" role="alert">
                    <span className="product-form-page__status-icon" aria-hidden="true">!</span>
                    <strong>Unable to load product</strong>
                    <span>{getApiErrorMessage(error).message}</span>
                </div>
            </section>
        );
    }

    if (!product) {
        return (
            <section className="product-form-page">
                <div className="product-form-page__status" role="status">
                    <span className="product-form-page__status-icon" aria-hidden="true">0</span>
                    <strong>Product not found</strong>
                    <span>The requested product could not be found.</span>
                </div>
            </section>
        );
    }

    return (
        <section className="product-form-page">
            <div className="product-form-page__header">
                <div>
                    <p>Shop Management</p>
                    <h1>Edit Product</h1>
                    <span>Update the selected product information.</span>
                </div>
            </div>

            {errorMessage && (
                <div className="product-form-page__error" role="alert">
                    {errorMessage}
                </div>
            )}

            <ProductForm
                initialValues={product}
                productId={productId}
                onSubmit={handleSubmit}
                isLoading={isUpdating}
                submitLabel="Update Product"
            />
        </section>
    );
}

export default EditProduct;
