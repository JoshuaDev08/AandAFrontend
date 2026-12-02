import { api } from "./client";

import type {
  ApiResponse,
  ResortLocation,
  RoomType,
  Attraction,
  AvailabilityPayload,
  AvailabilityResult,
  BookingPayload,
  BookingConfirmation,
} from "../types/public";

// Supports either arrays or Laravel paginated data.
function unwrapList<T>(value: T[] | { data: T[] }): T[] {
  return Array.isArray(value) ? value : value.data;
}

export const publicApi = {
  async getLocations(): Promise<ResortLocation[]> {
    const response =
      await api.get<ApiResponse<ResortLocation[] | { data: ResortLocation[] }>>(
        "/locations",
      );

    return unwrapList(response.data.data);
  },

  async getRooms(locationSlug: string): Promise<RoomType[]> {
    const response = await api.get<
      ApiResponse<RoomType[] | { data: RoomType[] }>
    >(`/locations/${encodeURIComponent(locationSlug)}/rooms`);

    return unwrapList(response.data.data);
  },

  async getAttractions(location?: string): Promise<Attraction[]> {
    const response = await api.get<
      ApiResponse<Attraction[] | { data: Attraction[] }>
    >("/attractions", { params: location ? { location } : undefined });

    return unwrapList(response.data.data);
  },

  async searchAvailability(
    payload: AvailabilityPayload,
  ): Promise<AvailabilityResult> {
    const response = await api.post<ApiResponse<AvailabilityResult>>(
      "/availability/search",
      payload,
    );

    return response.data.data;
  },

  async createBooking(payload: BookingPayload): Promise<BookingConfirmation> {
    const response = await api.post<ApiResponse<BookingConfirmation>>(
      "/bookings",
      payload,
    );

    return response.data.data;
  },
};
