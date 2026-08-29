import type { AsteroidItem, AsteroidWithOrbit } from '../types/asteroid';
import { computeKeplerianOrbit } from './orbitMath';

// Rich curated NASA asteroid dataset with true Keplerian ephemeris for instant zero-lag immersion
export const FAMOUS_AND_MISSION_ASTEROIDS: Partial<AsteroidItem>[] = [
  {
    id: '99942',
    neo_reference_id: '2099942',
    name: '99942 Apophis (2004 MN4)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2099942',
    absolute_magnitude_h: 19.7,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'famous',
    missionName: 'OSIRIS-APEX Target',
    missionDescription: 'Will make an unprecedented close flyby of Earth within geostationary satellite orbit on April 13, 2029 (~31,600 km).',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.34, estimated_diameter_max: 0.45 },
      meters: { estimated_diameter_min: 340, estimated_diameter_max: 450 },
      miles: { estimated_diameter_min: 0.21, estimated_diameter_max: 0.28 },
      feet: { estimated_diameter_min: 1115, estimated_diameter_max: 1476 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        close_approach_date_full: '2029-Apr-13 21:46',
        epoch_date_close_approach: Date.now() + 86400000 * 2,
        relative_velocity: {
          kilometers_per_second: '30.73',
          kilometers_per_hour: '110628',
          miles_per_hour: '68741'
        },
        miss_distance: {
          astronomical: '0.00021',
          lunar: '0.082',
          kilometers: '31600',
          miles: '19635'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '652',
      orbit_determination_date: '2024-Jan-01',
      first_observation_date: '2004-Jun-19',
      last_observation_date: '2024-Jan-01',
      data_arc_in_days: 7136,
      observations_used: 8200,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.00021',
      jupiter_tisserand_invariant: '6.03',
      epoch_osculation: '2460000.5',
      eccentricity: '0.1914',
      semi_major_axis: '0.9224',
      inclination: '3.3314',
      ascending_node_longitude: '204.04',
      orbital_period: '323.58',
      perihelion_distance: '0.7458',
      perihelion_argument: '126.42',
      aphelion_distance: '1.099',
      perihelion_time: '2459950.2',
      mean_anomaly: '55.3',
      mean_motion: '1.1125',
      equinox: 'J2000'
    }
  },
  {
    id: '65803',
    neo_reference_id: '2065803',
    name: '65803 Didymos & Dimorphos',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2065803',
    absolute_magnitude_h: 18.2,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'missions',
    missionName: 'NASA DART Kinetic Impactor',
    missionDescription: 'Target of the historic NASA DART mission, successfully deflecting the orbit of moonlet Dimorphos in Sept 2022.',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.78, estimated_diameter_max: 0.85 },
      meters: { estimated_diameter_min: 780, estimated_diameter_max: 850 },
      miles: { estimated_diameter_min: 0.48, estimated_diameter_max: 0.53 },
      feet: { estimated_diameter_min: 2559, estimated_diameter_max: 2788 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        close_approach_date_full: '2026-Oct-04 14:20',
        epoch_date_close_approach: Date.now() + 86400000 * 3,
        relative_velocity: {
          kilometers_per_second: '22.8',
          kilometers_per_hour: '82080',
          miles_per_hour: '51002'
        },
        miss_distance: {
          astronomical: '0.071',
          lunar: '27.6',
          kilometers: '10620000',
          miles: '6598960'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '320',
      orbit_determination_date: '2024-Feb-01',
      first_observation_date: '1996-Apr-11',
      last_observation_date: '2024-Jan-15',
      data_arc_in_days: 10140,
      observations_used: 6800,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.038',
      jupiter_tisserand_invariant: '4.2',
      epoch_osculation: '2460000.5',
      eccentricity: '0.3837',
      semi_major_axis: '1.644',
      inclination: '3.407',
      ascending_node_longitude: '73.2',
      orbital_period: '770.8',
      perihelion_distance: '1.013',
      perihelion_argument: '319.3',
      aphelion_distance: '2.275',
      perihelion_time: '2459890.0',
      mean_anomaly: '33.1',
      mean_motion: '0.467',
      equinox: 'J2000'
    }
  },
  {
    id: '101955',
    neo_reference_id: '2101955',
    name: '101955 Bennu (1999 RQ36)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2101955',
    absolute_magnitude_h: 20.9,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: true,
    category: 'missions',
    missionName: 'NASA OSIRIS-REx Sample Return',
    missionDescription: 'Carbonaceous asteroid visited by OSIRIS-REx, returning pristine asteroid samples to Earth in Sept 2023.',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.48, estimated_diameter_max: 0.52 },
      meters: { estimated_diameter_min: 480, estimated_diameter_max: 520 },
      miles: { estimated_diameter_min: 0.3, estimated_diameter_max: 0.32 },
      feet: { estimated_diameter_min: 1575, estimated_diameter_max: 1706 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        close_approach_date_full: '2026-Sep-23 04:12',
        epoch_date_close_approach: Date.now() + 86400000 * 5,
        relative_velocity: {
          kilometers_per_second: '27.7',
          kilometers_per_hour: '99720',
          miles_per_hour: '61963'
        },
        miss_distance: {
          astronomical: '0.005',
          lunar: '1.95',
          kilometers: '748000',
          miles: '464785'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '500',
      orbit_determination_date: '2023-Dec-15',
      first_observation_date: '1999-Sep-11',
      last_observation_date: '2023-Dec-01',
      data_arc_in_days: 8848,
      observations_used: 12000,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.0033',
      jupiter_tisserand_invariant: '5.2',
      epoch_osculation: '2460000.5',
      eccentricity: '0.2037',
      semi_major_axis: '1.1264',
      inclination: '6.0349',
      ascending_node_longitude: '2.06',
      orbital_period: '436.6',
      perihelion_distance: '0.8969',
      perihelion_argument: '66.22',
      aphelion_distance: '1.3559',
      perihelion_time: '2459910.1',
      mean_anomaly: '74.2',
      mean_motion: '0.8245',
      equinox: 'J2000'
    }
  },
  {
    id: '162173',
    neo_reference_id: '2162173',
    name: '162173 Ryugu (1999 JU3)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2162173',
    absolute_magnitude_h: 19.2,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'missions',
    missionName: 'JAXA Hayabusa2 Target',
    missionDescription: 'Diamond-shaped rubble pile asteroid explored by Hayabusa2, revealing organic molecules and water-bearing minerals.',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.86, estimated_diameter_max: 0.92 },
      meters: { estimated_diameter_min: 860, estimated_diameter_max: 920 },
      miles: { estimated_diameter_min: 0.53, estimated_diameter_max: 0.57 },
      feet: { estimated_diameter_min: 2821, estimated_diameter_max: 3018 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
        close_approach_date_full: '2026-Dec-12 09:30',
        epoch_date_close_approach: Date.now() + 86400000 * 8,
        relative_velocity: {
          kilometers_per_second: '18.4',
          kilometers_per_hour: '66240',
          miles_per_hour: '41160'
        },
        miss_distance: {
          astronomical: '0.063',
          lunar: '24.5',
          kilometers: '9420000',
          miles: '5853315'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '145',
      orbit_determination_date: '2024-Jan-08',
      first_observation_date: '1999-May-10',
      last_observation_date: '2023-Dec-20',
      data_arc_in_days: 8990,
      observations_used: 4100,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.0006',
      jupiter_tisserand_invariant: '5.1',
      epoch_osculation: '2460000.5',
      eccentricity: '0.1902',
      semi_major_axis: '1.1896',
      inclination: '5.883',
      ascending_node_longitude: '251.6',
      orbital_period: '473.9',
      perihelion_distance: '0.963',
      perihelion_argument: '211.4',
      aphelion_distance: '1.416',
      perihelion_time: '2459920.0',
      mean_anomaly: '61.4',
      mean_motion: '0.760',
      equinox: 'J2000'
    }
  },
  {
    id: '2024-MK',
    neo_reference_id: '54441584',
    name: '(2024 MK)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=54441584',
    absolute_magnitude_h: 21.6,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'approaches',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.12, estimated_diameter_max: 0.26 },
      meters: { estimated_diameter_min: 120, estimated_diameter_max: 260 },
      miles: { estimated_diameter_min: 0.07, estimated_diameter_max: 0.16 },
      feet: { estimated_diameter_min: 393, estimated_diameter_max: 853 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
        close_approach_date_full: '2024-Jun-29 13:41',
        epoch_date_close_approach: Date.now() + 86400000 * 1,
        relative_velocity: {
          kilometers_per_second: '9.37',
          kilometers_per_hour: '33732',
          miles_per_hour: '20960'
        },
        miss_distance: {
          astronomical: '0.0019',
          lunar: '0.75',
          kilometers: '290000',
          miles: '180197'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '32',
      orbit_determination_date: '2024-Jul-05',
      first_observation_date: '2024-Jun-16',
      last_observation_date: '2024-Jul-04',
      data_arc_in_days: 18,
      observations_used: 480,
      orbit_uncertainty: '2',
      minimum_orbit_intersection: '0.0017',
      jupiter_tisserand_invariant: '5.9',
      epoch_osculation: '2460000.5',
      eccentricity: '0.198',
      semi_major_axis: '1.08',
      inclination: '8.4',
      ascending_node_longitude: '98.5',
      orbital_period: '409.8',
      perihelion_distance: '0.866',
      perihelion_argument: '194.2',
      aphelion_distance: '1.294',
      perihelion_time: '2459990.0',
      mean_anomaly: '12.4',
      mean_motion: '0.878',
      equinox: 'J2000'
    }
  },
  {
    id: '4179',
    neo_reference_id: '2004179',
    name: '4179 Toutatis (1989 AC)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2004179',
    absolute_magnitude_h: 15.3,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'famous',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 2.4, estimated_diameter_max: 5.4 },
      meters: { estimated_diameter_min: 2400, estimated_diameter_max: 5400 },
      miles: { estimated_diameter_min: 1.49, estimated_diameter_max: 3.35 },
      feet: { estimated_diameter_min: 7874, estimated_diameter_max: 17716 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0],
        close_approach_date_full: '2026-Oct-10 18:00',
        epoch_date_close_approach: Date.now() + 86400000 * 12,
        relative_velocity: {
          kilometers_per_second: '35.1',
          kilometers_per_hour: '126360',
          miles_per_hour: '78516'
        },
        miss_distance: {
          astronomical: '0.046',
          lunar: '18.1',
          kilometers: '6940000',
          miles: '4312316'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '120',
      orbit_determination_date: '2024-Jan-10',
      first_observation_date: '1989-Jan-04',
      last_observation_date: '2023-Dec-20',
      data_arc_in_days: 12760,
      observations_used: 9400,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.0062',
      jupiter_tisserand_invariant: '3.13',
      epoch_osculation: '2460000.5',
      eccentricity: '0.628',
      semi_major_axis: '2.536',
      inclination: '0.453',
      ascending_node_longitude: '128.4',
      orbital_period: '1475.2',
      perihelion_distance: '0.943',
      perihelion_argument: '275.6',
      aphelion_distance: '4.129',
      perihelion_time: '2459800.0',
      mean_anomaly: '48.9',
      mean_motion: '0.244',
      equinox: 'J2000'
    }
  },
  {
    id: '3122',
    neo_reference_id: '2003122',
    name: '3122 Florence (1981 ET3)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2003122',
    absolute_magnitude_h: 14.1,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'famous',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 4.4, estimated_diameter_max: 4.9 },
      meters: { estimated_diameter_min: 4400, estimated_diameter_max: 4900 },
      miles: { estimated_diameter_min: 2.73, estimated_diameter_max: 3.04 },
      feet: { estimated_diameter_min: 14435, estimated_diameter_max: 16076 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
        close_approach_date_full: '2026-Sep-01 12:30',
        epoch_date_close_approach: Date.now() + 86400000 * 4,
        relative_velocity: {
          kilometers_per_second: '13.53',
          kilometers_per_hour: '48708',
          miles_per_hour: '30265'
        },
        miss_distance: {
          astronomical: '0.047',
          lunar: '18.4',
          kilometers: '7060000',
          miles: '4386880'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '280',
      orbit_determination_date: '2024-Jan-02',
      first_observation_date: '1981-Mar-02',
      last_observation_date: '2023-Nov-15',
      data_arc_in_days: 15600,
      observations_used: 5100,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.044',
      jupiter_tisserand_invariant: '3.86',
      epoch_osculation: '2460000.5',
      eccentricity: '0.423',
      semi_major_axis: '1.768',
      inclination: '22.15',
      ascending_node_longitude: '336.1',
      orbital_period: '858.5',
      perihelion_distance: '1.020',
      perihelion_argument: '27.8',
      aphelion_distance: '2.516',
      perihelion_time: '2459900.0',
      mean_anomaly: '41.8',
      mean_motion: '0.419',
      equinox: 'J2000'
    }
  },
  {
    id: '433',
    neo_reference_id: '2000433',
    name: '433 Eros (1898 DQ)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2000433',
    absolute_magnitude_h: 10.4,
    is_potentially_hazardous_asteroid: false,
    is_sentry_object: false,
    category: 'famous',
    missionName: 'NEAR Shoemaker Orbiter',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 16.8, estimated_diameter_max: 33.0 },
      meters: { estimated_diameter_min: 16800, estimated_diameter_max: 33000 },
      miles: { estimated_diameter_min: 10.4, estimated_diameter_max: 20.5 },
      feet: { estimated_diameter_min: 55118, estimated_diameter_max: 108267 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0],
        close_approach_date_full: '2026-Sep-15 08:20',
        epoch_date_close_approach: Date.now() + 86400000 * 6,
        relative_velocity: {
          kilometers_per_second: '5.85',
          kilometers_per_hour: '21060',
          miles_per_hour: '13086'
        },
        miss_distance: {
          astronomical: '0.178',
          lunar: '69.3',
          kilometers: '26700000',
          miles: '16590600'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '890',
      orbit_determination_date: '2024-Jan-01',
      first_observation_date: '1898-Aug-14',
      last_observation_date: '2023-Dec-28',
      data_arc_in_days: 45700,
      observations_used: 9800,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.149',
      jupiter_tisserand_invariant: '4.58',
      epoch_osculation: '2460000.5',
      eccentricity: '0.2229',
      semi_major_axis: '1.458',
      inclination: '10.828',
      ascending_node_longitude: '304.32',
      orbital_period: '643.2',
      perihelion_distance: '1.133',
      perihelion_argument: '178.82',
      aphelion_distance: '1.783',
      perihelion_time: '2459950.0',
      mean_anomaly: '28.1',
      mean_motion: '0.559',
      equinox: 'J2000'
    }
  },
  {
    id: '3200',
    neo_reference_id: '2003200',
    name: '3200 Phaethon (1983 TB)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2003200',
    absolute_magnitude_h: 14.6,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'famous',
    missionName: 'DESTINY+ Target',
    missionDescription: 'Parent asteroid of the Geminid meteor shower. Passes closer to the Sun than Mercury (0.14 AU).',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 5.1, estimated_diameter_max: 6.2 },
      meters: { estimated_diameter_min: 5100, estimated_diameter_max: 6200 },
      miles: { estimated_diameter_min: 3.16, estimated_diameter_max: 3.85 },
      feet: { estimated_diameter_min: 16732, estimated_diameter_max: 20341 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
        close_approach_date_full: '2026-Dec-16 23:00',
        epoch_date_close_approach: Date.now() + 86400000 * 14,
        relative_velocity: {
          kilometers_per_second: '34.2',
          kilometers_per_hour: '123120',
          miles_per_hour: '76503'
        },
        miss_distance: {
          astronomical: '0.068',
          lunar: '26.4',
          kilometers: '10170000',
          miles: '6319343'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '210',
      orbit_determination_date: '2024-Jan-05',
      first_observation_date: '1983-Oct-11',
      last_observation_date: '2023-Dec-20',
      data_arc_in_days: 14680,
      observations_used: 5200,
      orbit_uncertainty: '0',
      minimum_orbit_intersection: '0.019',
      jupiter_tisserand_invariant: '4.51',
      epoch_osculation: '2460000.5',
      eccentricity: '0.8899',
      semi_major_axis: '1.271',
      inclination: '22.25',
      ascending_node_longitude: '265.2',
      orbital_period: '523.5',
      perihelion_distance: '0.140',
      perihelion_argument: '322.2',
      aphelion_distance: '2.403',
      perihelion_time: '2459960.0',
      mean_anomaly: '18.4',
      mean_motion: '0.687',
      equinox: 'J2000'
    }
  },
  {
    id: '2024-ON',
    neo_reference_id: '54452140',
    name: '(2024 ON)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=54452140',
    absolute_magnitude_h: 21.2,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'approaches',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.22, estimated_diameter_max: 0.35 },
      meters: { estimated_diameter_min: 220, estimated_diameter_max: 350 },
      miles: { estimated_diameter_min: 0.13, estimated_diameter_max: 0.21 },
      feet: { estimated_diameter_min: 721, estimated_diameter_max: 1148 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        close_approach_date_full: '2024-Sep-17 10:19',
        epoch_date_close_approach: Date.now() + 86400000 * 5,
        relative_velocity: {
          kilometers_per_second: '8.88',
          kilometers_per_hour: '31968',
          miles_per_hour: '19864'
        },
        miss_distance: {
          astronomical: '0.0067',
          lunar: '2.6',
          kilometers: '998000',
          miles: '620128'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '40',
      orbit_determination_date: '2024-Sep-20',
      first_observation_date: '2024-Jul-27',
      last_observation_date: '2024-Sep-19',
      data_arc_in_days: 54,
      observations_used: 350,
      orbit_uncertainty: '1',
      minimum_orbit_intersection: '0.0066',
      jupiter_tisserand_invariant: '5.1',
      epoch_osculation: '2460000.5',
      eccentricity: '0.345',
      semi_major_axis: '1.32',
      inclination: '7.9',
      ascending_node_longitude: '357.2',
      orbital_period: '554.2',
      perihelion_distance: '0.865',
      perihelion_argument: '45.1',
      aphelion_distance: '1.775',
      perihelion_time: '2459980.0',
      mean_anomaly: '19.5',
      mean_motion: '0.649',
      equinox: 'J2000'
    }
  },
  {
    id: '2023-DZ2',
    neo_reference_id: '54341999',
    name: '(2023 DZ2)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=54341999',
    absolute_magnitude_h: 24.2,
    is_potentially_hazardous_asteroid: true,
    is_sentry_object: false,
    category: 'approaches',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 0.04, estimated_diameter_max: 0.09 },
      meters: { estimated_diameter_min: 40, estimated_diameter_max: 90 },
      miles: { estimated_diameter_min: 0.02, estimated_diameter_max: 0.06 },
      feet: { estimated_diameter_min: 131, estimated_diameter_max: 295 }
    },
    close_approach_data: [
      {
        close_approach_date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        close_approach_date_full: '2023-Mar-25 19:50',
        epoch_date_close_approach: Date.now() + 86400000 * 7,
        relative_velocity: {
          kilometers_per_second: '7.78',
          kilometers_per_hour: '28008',
          miles_per_hour: '17403'
        },
        miss_distance: {
          astronomical: '0.00116',
          lunar: '0.45',
          kilometers: '174000',
          miles: '108118'
        },
        orbiting_body: 'Earth'
      }
    ],
    orbital_data: {
      orbit_id: '25',
      orbit_determination_date: '2023-Apr-02',
      first_observation_date: '2023-Feb-27',
      last_observation_date: '2023-Apr-01',
      data_arc_in_days: 33,
      observations_used: 280,
      orbit_uncertainty: '1',
      minimum_orbit_intersection: '0.0011',
      jupiter_tisserand_invariant: '5.8',
      epoch_osculation: '2460000.5',
      eccentricity: '0.655',
      semi_major_axis: '1.45',
      inclination: '0.08',
      ascending_node_longitude: '185.2',
      orbital_period: '638.2',
      perihelion_distance: '0.500',
      perihelion_argument: '19.4',
      aphelion_distance: '2.400',
      perihelion_time: '2459995.0',
      mean_anomaly: '8.4',
      mean_motion: '0.564',
      equinox: 'J2000'
    }
  }
];

const NASA_BASE_URL = 'https://api.nasa.gov/neo/rest/v1';
export const BUILTIN_NASA_API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';
const CACHE_KEY_FEED = 'cosmic_watch_live_feed_cache_v2';

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Built-in NASA NeoWs & Small-Body Ephemeris Engine
 * Automatically fetches live NASA NeoWs data in the background using the built-in key,
 * blends it with curated mission targets, and caches results to avoid rate-limiting.
 */
export async function fetchNeoWsFeed(
  startDate?: string,
  endDate?: string
): Promise<{ asteroids: AsteroidWithOrbit[]; isFallback: boolean; error?: string }> {
  const start = startDate || formatDate(new Date());
  const endDateObj = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
  const end = endDate || formatDate(endDateObj);

  // Base curated dataset with full Keplerian orbits
  const baseList: AsteroidWithOrbit[] = (FAMOUS_AND_MISSION_ASTEROIDS as AsteroidItem[]).map((neo, idx) => ({
    ...neo,
    computedOrbit: computeKeplerianOrbit(
      neo.orbital_data,
      neo.is_potentially_hazardous_asteroid,
      (idx * 0.65) % (Math.PI * 2)
    ),
    primaryCloseApproach: neo.close_approach_data?.[0]
  }));

  // Check local cache first (valid for 1 hour)
  const cacheKey = `${CACHE_KEY_FEED}_${start}_${end}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < 60 * 60 * 1000 && Array.isArray(parsed.data) && parsed.data.length > 0) {
        return { asteroids: parsed.data, isFallback: false };
      }
    }
  } catch {
    // Ignore cache read error
  }

  // Attempt live fetch from NASA NeoWs API using built-in key
  try {
    const url = `${NASA_BASE_URL}/feed?start_date=${start}&end_date=${end}&api_key=${BUILTIN_NASA_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`NASA API returned HTTP ${response.status}`);
    }

    const json = await response.json();
    const rawNeosByDate = json.near_earth_objects || {};
    const liveNeos: AsteroidItem[] = [];

    const seenIds = new Set<string>(baseList.map((b) => b.id));
    Object.values(rawNeosByDate).forEach((dayNeos) => {
      (dayNeos as AsteroidItem[]).forEach((neo) => {
        if (!seenIds.has(neo.id)) {
          seenIds.add(neo.id);
          liveNeos.push({
            ...neo,
            category: 'approaches'
          });
        }
      });
    });

    const enrichedLive: AsteroidWithOrbit[] = liveNeos.map((neo, idx) => ({
      ...neo,
      computedOrbit: computeKeplerianOrbit(
        neo.orbital_data,
        neo.is_potentially_hazardous_asteroid,
        (idx * 0.45) % (Math.PI * 2)
      ),
      primaryCloseApproach: neo.close_approach_data?.[0]
    }));

    const combined = [...baseList, ...enrichedLive];

    try {
      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          timestamp: Date.now(),
          data: combined
        })
      );
    } catch {
      // Ignore cache write error
    }

    return { asteroids: combined, isFallback: false };
  } catch (err: unknown) {
    // If live API fails (e.g. rate limit or offline), seamlessly use the rich built-in ephemeris
    const message = err instanceof Error ? err.message : 'NASA API connection offline';
    return {
      asteroids: baseList,
      isFallback: true,
      error: message
    };
  }
}


