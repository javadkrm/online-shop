import { z } from "zod";

export const productSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title is required."),

    description: z
        .string()
        .trim()
        .min(1, "Description is required."),

    price: z
        .number({ error: "Price is required." })
        .positive("Price must be greater than zero."),

    category: z
        .string()
        .trim()
        .min(1, "Category is required."),
});

export type ProductFormValues = z.infer<typeof productSchema>;
