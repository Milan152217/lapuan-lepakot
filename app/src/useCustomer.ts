import { useQuery } from "@tanstack/react-query";
import { getCustomer } from "./api";

export function useCustomer() {
    return useQuery({
        queryKey: ["customer", 2],

        queryFn: ({ signal }) =>
            getCustomer(signal)
    });
}