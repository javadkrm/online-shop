import { useEffect } from "react";
import { useForm, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    productSchema,
    type ProductFormValues,
} from "../../schemas/productSchema";
import "./ProductForm.scss";

export interface ProductFormProps {
    initialValues?: Partial<ProductFormValues>;
    productId?: number;
    onSubmit: (values: ProductFormValues) => void | Promise<void>;
    isLoading?: boolean;
    submitLabel?: string;
}

const emptyValues: DefaultValues<ProductFormValues> = {
    title: "",
    description: "",
    price: undefined,
    category: "",
};

function getDefaultValues(
    initialValues?: Partial<ProductFormValues>
): DefaultValues<ProductFormValues> {
    return {
        title: initialValues?.title ?? emptyValues.title,
        description: initialValues?.description ?? emptyValues.description,
        price: initialValues?.price ?? emptyValues.price,
        category: initialValues?.category ?? emptyValues.category,
    };
}

function ProductForm({
    initialValues,
    productId,
    onSubmit,
    isLoading = false,
    submitLabel = "Save product",
}: ProductFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: getDefaultValues(initialValues),
        mode: "onBlur",
    });

    useEffect(() => {
        reset(getDefaultValues(initialValues));
    }, [
        initialValues?.title,
        initialValues?.description,
        initialValues?.price,
        initialValues?.category,
        productId,
        reset,
    ]);

    const submitting = isLoading || isSubmitting;

    return (
        <form
            className="product-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            <div className="product-form__field">
                <label htmlFor="product-title" className="product-form__label">
                    Title
                </label>
                <input
                    id="product-title"
                    type="text"
                    className={`product-form__control${errors.title ? " is-invalid" : ""}`}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                        errors.title ? "product-title-error" : undefined
                    }
                    {...register("title")}
                />
                {errors.title && (
                    <div
                        id="product-title-error"
                        className="product-form__error"
                        role="alert"
                    >
                        {errors.title.message}
                    </div>
                )}
            </div>

            <div className="product-form__field product-form__field--full">
                <label htmlFor="product-description" className="product-form__label">
                    Description
                </label>
                <textarea
                    id="product-description"
                    rows={4}
                    className={`product-form__control product-form__control--textarea${errors.description ? " is-invalid" : ""}`}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                        errors.description
                            ? "product-description-error"
                            : undefined
                    }
                    {...register("description")}
                />
                {errors.description && (
                    <div
                        id="product-description-error"
                        className="product-form__error"
                        role="alert"
                    >
                        {errors.description.message}
                    </div>
                )}
            </div>

            <div className="product-form__field">
                <label htmlFor="product-price" className="product-form__label">
                    Price
                </label>
                <input
                    id="product-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className={`product-form__control${errors.price ? " is-invalid" : ""}`}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={
                        errors.price ? "product-price-error" : undefined
                    }
                    {...register("price", { valueAsNumber: true })}
                />
                {errors.price && (
                    <div
                        id="product-price-error"
                        className="product-form__error"
                        role="alert"
                    >
                        {errors.price.message}
                    </div>
                )}
            </div>

            <div className="product-form__field">
                <label htmlFor="product-category" className="product-form__label">
                    Category
                </label>
                <input
                    id="product-category"
                    type="text"
                    className={`product-form__control${errors.category ? " is-invalid" : ""}`}
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                        errors.category ? "product-category-error" : undefined
                    }
                    {...register("category")}
                />
                {errors.category && (
                    <div
                        id="product-category-error"
                        className="product-form__error"
                        role="alert"
                    >
                        {errors.category.message}
                    </div>
                )}
            </div>

            <button
                type="submit"
                className="product-form__submit"
                disabled={submitting}
            >
                {submitting ? "Saving..." : submitLabel}
            </button>
        </form>
    );
}

export default ProductForm;
