import { useEffect, useState } from "react";
import { getApiErrorMessage } from "../services/api/apiErrorHandler";

function useFetch<T>(url: string) {

    const [data, setData] = useState<T | null>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {

        const controller = new AbortController();

        async function fetchData() {
            try {
                setLoading(true);
                setError(null);

                const response = await fetch(url, {
                    signal: controller.signal
                });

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

                const result: T = await response.json();

                setData(result);
            } catch (err) {
                if (!(err instanceof Error && err.name === "AbortError")) {
                    setError(getApiErrorMessage(err).message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchData()
    }, [url])

    return {data, loading, error}
}

export default useFetch