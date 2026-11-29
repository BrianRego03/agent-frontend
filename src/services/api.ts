
const API_BASE_URL = "http://localhost:8080";

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: options.credentials ?? "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);

        throw {
            status: response.status,
            data: errorBody
        };
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}
