import './AddProduct.scss';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../../../app/hooks';
import { addToast } from '../../../feedback/feedbackSlice';
import { getApiErrorMessage } from '../../../../services/api/apiErrorHandler';
import { useAddProductMutation } from '../../services/productsApi';
import type { CreateProductRequest } from '../../types/Product';
import type { ProductFormValues } from '../../schemas/productSchema';
import ProductForm from '../productForm/ProductForm';

function AddProduct() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [addProduct, { isLoading }] = useAddProductMutation();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (values: ProductFormValues) => {
        setErrorMessage(null);

        const request: CreateProductRequest = values;

        try {
            await addProduct(request).unwrap();
            dispatch(addToast({
                id: `product-added-${Date.now()}`,
                type: 'success',
                message: 'Product added in the demo environment. Changes are not permanent.',
            }));
            navigate('/panel/products');
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error).message);
        }
    };

    return (
        <section className="product-form-page">
            <div className="product-form-page__header">
                <p>Shop Management</p>
                <h1>Add Product</h1>
                <span>Create a new product for your catalog.</span>
            </div>

            {errorMessage && (
                <div className="product-form-page__error" role="alert">
                    {errorMessage}
                </div>
            )}

            <ProductForm
                onSubmit={handleSubmit}
                isLoading={isLoading}
                submitLabel="Add Product"
            />
        </section>
    );
}

export default AddProduct;