import { useInfiniteQuery } from "@tanstack/react-query";
import { getMatches } from "./api";

export function useMatches() {
    return useInfiniteQuery({
        queryKey: ["items", 2, "pages"],

        queryFn: ({ pageParam, signal }) =>
            getMatches(pageParam, signal),

        initialPageParam: undefined as string | undefined,

        getNextPageParam: (lastPage) =>
            lastPage.next ?? undefined
    });
}