import type { Customer, MatchResponse } from "./types";

const API = "https://vectorsigma.org/briefer/api/v1";
const CUSTOMER = 2;
const PAGE_SIZE = 6;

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

// Wait before retrying
function wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Fetch data with HTTP 429 retry handling
async function getJSON<T>(url: URL): Promise<T> {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const response = await fetch(url);

        if (response.ok) {
            return await response.json() as T;
        }

        if (response.status === 429 && attempt < maxAttempts) {
            const retryAfter = response.headers.get("Retry-After");

            let seconds = 3;

            if (retryAfter !== null) {
                if (/^\d+$/.test(retryAfter)) {
                    seconds = Number(retryAfter);
                } else {
                    const date = Date.parse(retryAfter);

                    if (Number.isFinite(date)) {
                        seconds = Math.max(
                            0,
                            (date - Date.now()) / 1000
                        );
                    }
                }
            }

            await wait(seconds * 1000);
            continue;
        }

        throw new Error(`API request failed: HTTP ${response.status}`);
    }

    throw new Error("Unable to load API data.");
}

// Get match data
export function getMatches(cursor?: string): Promise<MatchResponse> {
    const params: Record<string, string | number> = {
        limit: PAGE_SIZE
    };

    if (cursor) {
        params.cursor = cursor;
    }

    return getJSON<MatchResponse>(apiUrl("/items", params));
}

// Get customer information
export function getCustomer(): Promise<Customer> {
    return getJSON<Customer>(apiUrl("/customer"));
}