import type { Customer, MatchResponse } from "./types";

const API = "https://vectorsigma.org/briefer/api/v1";
const CUSTOMER = 2;
const PAGE_SIZE = 6;

// Custom API error
export class ApiError extends Error {
    status: number;
    retryAfter: number | null;

    constructor(status: number, retryAfter: number | null) {
        super(`API request failed: HTTP ${status}`);

        this.name = "ApiError";
        this.status = status;
        this.retryAfter = retryAfter;
    }
}

// Build API URL
function apiUrl(
    path: string,
    params: Record<string, string | number> = {}
): URL {
    const url = new URL(API + path);

    url.searchParams.set("customer", String(CUSTOMER));

    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, String(value));
    }

    return url;
}

// Read Retry-After header
function parseRetryAfter(value: string | null): number | null {
    if (value === null) {
        return null;
    }

    if (/^\d+$/.test(value)) {
        return Number(value);
    }

    const date = Date.parse(value);

    if (Number.isFinite(date)) {
        return Math.max(0, (date - Date.now()) / 1000);
    }

    return null;
}

// Fetch API data
async function getJSON<T>(
    url: URL,
    signal?: AbortSignal
): Promise<T> {
    const response = await fetch(url, { signal });

    if (!response.ok) {
        const retryAfter = parseRetryAfter(
            response.headers.get("Retry-After")
        );

        throw new ApiError(response.status, retryAfter);
    }

    return await response.json() as T;
}

// Get match data with pagination
export function getMatches(
    cursor?: string,
    signal?: AbortSignal
): Promise<MatchResponse> {
    const params: Record<string, string | number> = {
        limit: PAGE_SIZE
    };

    if (cursor) {
        params.cursor = cursor;
    }

    return getJSON<MatchResponse>(
        apiUrl("/items", params),
        signal
    );
}

// Get customer information
export function getCustomer(
    signal?: AbortSignal
): Promise<Customer> {
    return getJSON<Customer>(
        apiUrl("/customer"),
        signal
    );
}