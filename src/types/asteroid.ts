export type AsteroidCategory = 'all' | 'approaches' | 'hazardous' | 'famous' | 'missions';

export interface CloseApproachData {
  close_approach_date: string;
  close_approach_date_full: string;
  epoch_date_close_approach: number;
  relative_velocity: {
    kilometers_per_second: string;
    kilometers_per_hour: string;
    miles_per_hour: string;
  };
  miss_distance: {
    astronomical: string;
    lunar: string;
    kilometers: string;
    miles: string;
  };
  orbiting_body: string;
}

export interface EstimatedDiameter {
  kilometers: {
    estimated_diameter_min: number;
    estimated_diameter_max: number;
  };
  meters: {
    estimated_diameter_min: number;
    estimated_diameter_max: number;
  };
  miles: {
    estimated_diameter_min: number;
    estimated_diameter_max: number;
  };
  feet: {
    estimated_diameter_min: number;
    estimated_diameter_max: number;
  };
}

export interface OrbitalData {
  orbit_id: string;
  orbit_determination_date: string;
  first_observation_date: string;
  last_observation_date: string;
  data_arc_in_days: number;
  observations_used: number;
  orbit_uncertainty: string;
  minimum_orbit_intersection: string;
  jupiter_tisserand_invariant: string;
  epoch_osculation: string;
  eccentricity: string;
  semi_major_axis: string;
  inclination: string;
  ascending_node_longitude: string;
  orbital_period: string;
  perihelion_distance: string;
  perihelion_argument: string;
  aphelion_distance: string;
  perihelion_time: string;
  mean_anomaly: string;
  mean_motion: string;
  equinox: string;
  orbit_class?: {
    orbit_class_type: string;
    orbit_class_description: string;
    orbit_class_range: string;
  };
}

export interface AsteroidItem {
  id: string;
  neo_reference_id: string;
  name: string;
  nasa_jpl_url: string;
  absolute_magnitude_h: number;
  is_potentially_hazardous_asteroid: boolean;
  is_sentry_object: boolean;
  estimated_diameter: EstimatedDiameter;
  close_approach_data: CloseApproachData[];
  orbital_data?: OrbitalData;
  category?: AsteroidCategory;
  missionName?: string;
  missionDescription?: string;
}

export interface ComputedOrbit {
  points: [number, number, number][];
  currentPosition: [number, number, number];
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  ascendingNode: number;
  perihelionArg: number;
  periodDays: number;
  perihelionDist: number;
  aphelionDist: number;
  color: string;
}

export interface AsteroidWithOrbit extends AsteroidItem {
  computedOrbit?: ComputedOrbit;
  primaryCloseApproach?: CloseApproachData;
}

export interface TelemetryStats {
  totalCount: number;
  hazardousCount: number;
  closestDistanceKm: number;
  closestDistanceLD: number;
  closestAsteroidName: string;
  fastestSpeedKmh: number;
  fastestAsteroidName: string;
  largestDiameterM: number;
  largestAsteroidName: string;
}
