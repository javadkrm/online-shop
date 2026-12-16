import type { ProductResponse } from "../types/Product";
import { getApiErrorMessage } from "../../../services/api/apiErrorHandler";

export async function getProducts(
  page: number,
  limit: number
): Promise<ProductResponse> {
  const skip = (page - 1) * limit;

  const response = await fetch(
    `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
  );

  if (!response.ok) {
    let responseData: unknown;
    try {
      responseData = await response.json();
    } catch {
      responseData = undefined;
    }

    throw getApiErrorMessage({
      status: response.status,
      data: responseData,
      error: response.statusText,
    });
  }

  return response.json() as Promise<ProductResponse>;
}