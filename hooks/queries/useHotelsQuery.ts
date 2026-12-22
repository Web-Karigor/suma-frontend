import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { hotelsApiPath, normalizeHotelsPageResponse } from "@/helpers/hotel";
import { apiFetch } from "@/lib/apiFetch";
import type { HotelsApiResponse, HotelsPageData } from "@/types/hotel";

export async function fetchHotelsPage(page: number, search = ""): Promise<HotelsPageData> {
  const response = await apiFetch<HotelsApiResponse>(hotelsApiPath(page, search));
  return normalizeHotelsPageResponse(response, page);
}

export function useHotelsQuery(page = 1, search = "") {
  const normalizedSearch = search.trim().length >= 3 ? search.trim() : "";
  return useQuery<HotelsPageData, Error>({
    queryKey: ["hotels", page, normalizedSearch],
    queryFn: () => fetchHotelsPage(page, normalizedSearch),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
}
