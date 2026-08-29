export interface UserProfile {
  id: string;
  email: string;
  created_at?: string;
}

export interface WatchlistRecord {
  id: string;
  user_id: string;
  asteroid_id: string;
  asteroid_name: string;
  close_approach_date: string;
  is_hazardous?: boolean;
  miss_distance_km?: number;
  miss_distance_lunar?: number;
  estimated_diameter_max_m?: number;
  velocity_kms?: number;
  created_at: string;
}

export interface CloseApproachAlert {
  asteroid_id: string;
  asteroid_name: string;
  close_approach_date: string;
  daysRemaining: number;
  miss_distance_km?: number;
  is_hazardous?: boolean;
}
