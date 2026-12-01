export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ResortLocation {
  id: number;
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  featured_image?: string | null;
  is_featured?: boolean;
}

export interface Attraction {
  id: number;
  name: string;
  description?: string | null;
  address?: string | null;
  distance?: string | number | null;
  distance_km?: string | number | null;
  map_url?: string | null;
  location?: string | { name?: string; slug?: string } | null;
  location_name?: string | null;
  location_slug?: string | null;
  is_active?: boolean;
  status?: string;
}

export interface RoomImage {
  id?: number;
  url?: string | null;
  image_url?: string | null;
  path?: string | null;
}

export interface RoomType {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  capacity?: {
    max_adults: number;
    max_children: number;
    max_occupancy: number;
  };
  images?: RoomImage[];
  property?: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface AvailabilityPayload {
  location_id: number;
  check_in: string;
  check_out: string;
  adults: number;
  children: number;
  rooms: number;
}

export interface AvailableRoom {
  room_type_id: number;
  name: string;
  slug: string;
  available_units: number;
  pricing: {
    nights: number;
    subtotal: string;
    total: string;
    currency?: string;
  };
  capacity?: {
    max_adults: number;
    max_children: number;
    max_occupancy: number;
  };
  location: {
    id: number;
    name: string;
    slug: string;
  };
  property: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface AvailabilityResult {
  search: AvailabilityPayload & {
    nights: number;
  };
  results: AvailableRoom[];
  total_room_types: number;
}
