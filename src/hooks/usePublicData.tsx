import { useMutation, useQuery } from "@tanstack/react-query";
import { publicApi } from "../api/publicApi";
import type { AvailabilityPayload } from "../types/public";

export function useLocations() {
  return useQuery({
    queryKey: ["public", "locations"],
    queryFn: publicApi.getLocations,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useRooms(locationSlug?: string) {
  return useQuery({
    queryKey: ["public", "rooms", locationSlug],
    queryFn: () => publicApi.getRooms(locationSlug!),
    enabled: Boolean(locationSlug),
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}

export function useAttractions(location?: string, enabled = true) {
  return useQuery({
    queryKey: ["public", "attractions", location ?? "all"],
    queryFn: () => publicApi.getAttractions(location),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useAvailabilitySearch() {
  return useMutation({
    mutationFn: publicApi.searchAvailability,
  });
}

export function useAvailabilityResults(payload: AvailabilityPayload | null) {
  return useQuery({
    queryKey: ["public", "availability", payload],
    queryFn: () => publicApi.searchAvailability(payload!),
    enabled: Boolean(payload),
    staleTime: 30_000,
    retry: 1,
  });
}
