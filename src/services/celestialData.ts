export interface MoonDef {
  id: string;
  name: string;
  radius: number; // scene visual radius
  orbitRadius: number; // scene visual orbit distance
  periodDays: number;
  color: string;
  textureType: 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'enceladus' | 'mimas' | 'triton' | 'moon' | 'rocky';
  description: string;
  diameterKm: number;
  orbitalPeriodDays: number;
  discoveryYear: string;
  notableFact: string;
}

export interface ExplorationMission {
  name: string;
  agency: string;
  year: string;
  type: 'Orbiter' | 'Flyby' | 'Lander' | 'Rover' | 'Sample Return';
  description: string;
}

export interface CelestialBodyData {
  id: string;
  name: string;
  category: 'star' | 'terrestrial' | 'gas_giant' | 'ice_giant' | 'dwarf_planet' | 'asteroid_belt' | 'moon';
  semiMajorAxisAU: number;
  eccentricity: number;
  inclinationDeg: number;
  orbitalPeriodDays: number;
  rotationPeriodHours: number;
  axialTiltDeg: number;
  radiusScene: number;
  diameterKm: number;
  massKg: string;
  gravityMps2: number;
  meanTempC: number;
  color: string;
  orbitColor: string;
  description: string;
  detailedOverview: string;
  atmosphere: { name: string; percentage: number }[];
  rings?: {
    innerRadius: number;
    outerRadius: number;
    color: string;
    opacity: number;
    tiltDeg?: number;
  };
  moons: MoonDef[];
  missions: ExplorationMission[];
  interestingFacts: string[];
}

export const CELESTIAL_BODIES: Record<string, CelestialBodyData> = {
  sun: {
    id: 'sun',
    name: 'Sun (Sol)',
    category: 'star',
    semiMajorAxisAU: 0,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalPeriodDays: 0,
    rotationPeriodHours: 609.12, // ~25.4 days at equator
    axialTiltDeg: 7.25,
    radiusScene: 2.2,
    diameterKm: 1392700,
    massKg: '1.989 × 10³⁰ kg (99.86% of Solar System)',
    gravityMps2: 274.0,
    meanTempC: 5505, // Surface temp (15M °C core)
    color: '#ffaa00',
    orbitColor: '#ffaa00',
    description: 'Yellow dwarf star (G2V) at the gravitational center of our solar system.',
    detailedOverview:
      'The Sun is the powerhouse of the solar system, generating 3.8 × 10²⁶ Watts through thermonuclear fusion in its 15,000,000°C core. Its magnetic dynamo drives solar flares, coronal mass ejections, and the solar wind.',
    atmosphere: [
      { name: 'Hydrogen (H₂)', percentage: 73.46 },
      { name: 'Helium (He)', percentage: 24.85 },
      { name: 'Oxygen (O)', percentage: 0.77 },
      { name: 'Carbon (C)', percentage: 0.29 },
      { name: 'Iron & Others', percentage: 0.63 }
    ],
    moons: [],
    missions: [
      { name: 'Parker Solar Probe', agency: 'NASA', year: '2018–Present', type: 'Orbiter', description: 'Fastest human-made object, swooping within 3.8 million miles of the photosphere.' },
      { name: 'Solar Orbiter', agency: 'ESA/NASA', year: '2020–Present', type: 'Orbiter', description: 'High-resolution imaging of solar poles and magnetic field lines.' },
      { name: 'SOHO', agency: 'ESA/NASA', year: '1995–Present', type: 'Orbiter', description: 'Longest-running solar observatory, discovering over 4,000 comets.' }
    ],
    interestingFacts: [
      'Accounts for 99.86% of all mass in the Solar System.',
      'Core pressure exceeds 260 billion times Earth atmospheric pressure.',
      'Light produced in the core takes ~100,000 years to reach the surface, then 8 minutes and 20 seconds to reach Earth.'
    ]
  },

  mercury: {
    id: 'mercury',
    name: 'Mercury',
    category: 'terrestrial',
    semiMajorAxisAU: 0.387,
    eccentricity: 0.2056,
    inclinationDeg: 7.0,
    orbitalPeriodDays: 87.97,
    rotationPeriodHours: 1407.6, // 58.6 Earth days
    axialTiltDeg: 0.034,
    radiusScene: 0.42,
    diameterKm: 4879,
    massKg: '3.301 × 10²³ kg (0.055 Earths)',
    gravityMps2: 3.7,
    meanTempC: 167, // Day +430°C, Night -180°C
    color: '#a8a29e',
    orbitColor: '#78716c',
    description: 'Smallest planet, scorched terrestrial world with vast iron core.',
    detailedOverview:
      'Mercury has the most eccentric orbit of all 8 planets. With virtually no atmosphere to trap heat, its surface experiences the most extreme temperature swings in the solar system, from 430°C on the sunlit side to -180°C in the shadows.',
    atmosphere: [
      { name: 'Oxygen (O₂)', percentage: 42.0 },
      { name: 'Sodium (Na)', percentage: 29.0 },
      { name: 'Hydrogen (H₂)', percentage: 22.0 },
      { name: 'Helium (He)', percentage: 6.0 },
      { name: 'Potassium (K)', percentage: 1.0 }
    ],
    moons: [],
    missions: [
      { name: 'MESSENGER', agency: 'NASA', year: '2011–2015', type: 'Orbiter', description: 'Mapped 100% of Mercury, discovering water ice in permanently shadowed polar craters.' },
      { name: 'BepiColombo', agency: 'ESA/JAXA', year: '2018–Present', type: 'Orbiter', description: 'Dual orbiter conducting multiple flybys ahead of orbital insertion.' },
      { name: 'Mariner 10', agency: 'NASA', year: '1974–1975', type: 'Flyby', description: 'First spacecraft to explore Mercury, completing 3 close encounters.' }
    ],
    interestingFacts: [
      'A year on Mercury is only 88 days, but a single solar day lasts 176 Earth days.',
      'Possesses a massive metallic core making up ~85% of the planet’s radius.',
      'Water ice persists in permanently shadowed crater floors near the poles.'
    ]
  },

  venus: {
    id: 'venus',
    name: 'Venus',
    category: 'terrestrial',
    semiMajorAxisAU: 0.723,
    eccentricity: 0.0067,
    inclinationDeg: 3.39,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5, // 243 days retrograde
    axialTiltDeg: 177.3,
    radiusScene: 0.78,
    diameterKm: 12104,
    massKg: '4.867 × 10²⁴ kg (0.815 Earths)',
    gravityMps2: 8.87,
    meanTempC: 464, // Runaway greenhouse
    color: '#f59e0b',
    orbitColor: '#b45309',
    description: 'Veiled inferno with runaway greenhouse effect and retrograde rotation.',
    detailedOverview:
      'Often called Earth’s twin due to similar size and density, Venus is the hottest planet in our solar system. Its dense atmosphere of carbon dioxide and clouds of sulfuric acid create a crushing surface pressure 92 times that of Earth.',
    atmosphere: [
      { name: 'Carbon Dioxide (CO₂)', percentage: 96.5 },
      { name: 'Nitrogen (N₂)', percentage: 3.5 },
      { name: 'Sulfur Dioxide (SO₂)', percentage: 0.015 },
      { name: 'Water Vapor', percentage: 0.002 }
    ],
    moons: [],
    missions: [
      { name: 'Venera 13', agency: 'Soviet Union', year: '1981', type: 'Lander', description: 'Transmitted first color panoramic images and soil analysis from the 460°C surface.' },
      { name: 'Magellan', agency: 'NASA', year: '1989–1994', type: 'Orbiter', description: 'Radar-mapped 98% of the surface through impenetrable cloud decks.' },
      { name: 'Akatsuki', agency: 'JAXA', year: '2015–Present', type: 'Orbiter', description: 'Studies super-rotating atmosphere, lightning, and atmospheric waves.' },
      { name: 'DAVINCI / VERITAS', agency: 'NASA', year: '2029–2031+', type: 'Orbiter', description: 'Upcoming missions to probe noble gases and high-res radar surface composition.' }
    ],
    interestingFacts: [
      'Rotates backwards (retrograde) compared to most planets — the Sun rises in the west.',
      'Surface atmospheric pressure is equal to being 900 meters (3,000 ft) underwater on Earth.',
      'Clouds super-rotate around the entire planet in just 4 Earth days.'
    ]
  },

  earth: {
    id: 'earth',
    name: 'Earth',
    category: 'terrestrial',
    semiMajorAxisAU: 1.0,
    eccentricity: 0.0167,
    inclinationDeg: 0.0,
    orbitalPeriodDays: 365.256,
    rotationPeriodHours: 23.934,
    axialTiltDeg: 23.44,
    radiusScene: 0.85,
    diameterKm: 12742,
    massKg: '5.972 × 10²⁴ kg (1.00 Earth)',
    gravityMps2: 9.807,
    meanTempC: 15,
    color: '#00d2ff',
    orbitColor: '#00b4d8',
    description: 'Cradle of life, boasting liquid surface oceans and active plate tectonics.',
    detailedOverview:
      'The only world in the universe known to harbor life. Earth’s dynamic magnetosphere protects its atmosphere from solar wind, while its vast oceans and plate tectonics regulate climate and chemical cycles over billions of years.',
    atmosphere: [
      { name: 'Nitrogen (N₂)', percentage: 78.08 },
      { name: 'Oxygen (O₂)', percentage: 20.95 },
      { name: 'Argon (Ar)', percentage: 0.93 },
      { name: 'Carbon Dioxide (CO₂)', percentage: 0.04 },
      { name: 'Water Vapor (H₂O)', percentage: 0.4 }
    ],
    moons: [
      {
        id: 'moon',
        name: 'The Moon (Luna)',
        radius: 0.23,
        orbitRadius: 2.2,
        periodDays: 27.32,
        color: '#cbd5e1',
        textureType: 'moon',
        description: 'Earth’s only natural satellite, tidally locked and crater-scarred.',
        diameterKm: 3474,
        orbitalPeriodDays: 27.3,
        discoveryYear: 'Prehistoric',
        notableFact: 'Only extraterrestrial body humans have set foot on (Apollo missions).'
      }
    ],
    missions: [
      { name: 'ISS (International Space Station)', agency: 'NASA/ESA/JAXA/CSA', year: '1998–Present', type: 'Orbiter', description: 'Continuous human presence in low Earth orbit for over 25 years.' },
      { name: 'Landsat / Sentinel Fleet', agency: 'NASA/ESA', year: '1972–Present', type: 'Orbiter', description: 'Earth observation constellation monitoring oceans, ice sheets, and ecosystems.' }
    ],
    interestingFacts: [
      'Vast oceans cover 71% of Earth’s surface, containing 97% of Earth’s water.',
      'Earth’s molten nickel-iron outer core creates a protective magnetosphere.',
      'The Moon stabilizes Earth’s 23.4° axial tilt, ensuring stable seasonal climates.'
    ]
  },

  mars: {
    id: 'mars',
    name: 'Mars',
    category: 'terrestrial',
    semiMajorAxisAU: 1.524,
    eccentricity: 0.0934,
    inclinationDeg: 1.85,
    orbitalPeriodDays: 686.98,
    rotationPeriodHours: 24.62,
    axialTiltDeg: 25.19,
    radiusScene: 0.55,
    diameterKm: 6779,
    massKg: '6.417 × 10²³ kg (0.107 Earths)',
    gravityMps2: 3.72,
    meanTempC: -63,
    color: '#ef4444',
    orbitColor: '#991b1b',
    description: 'The Red Planet, host to colossal volcanoes and evidence of ancient water.',
    detailedOverview:
      'Mars possesses dramatic geological wonders: Olympus Mons, a shield volcano three times the height of Mt. Everest, and Valles Marineris, a canyon system that spans the width of the United States. Evidence confirms rivers and lakes flowed across its surface 3.5 billion years ago.',
    atmosphere: [
      { name: 'Carbon Dioxide (CO₂)', percentage: 95.32 },
      { name: 'Nitrogen (N₂)', percentage: 2.6 },
      { name: 'Argon (Ar)', percentage: 1.9 },
      { name: 'Oxygen (O₂)', percentage: 0.13 },
      { name: 'Carbon Monoxide', percentage: 0.08 }
    ],
    moons: [
      {
        id: 'phobos',
        name: 'Phobos',
        radius: 0.1,
        orbitRadius: 1.1,
        periodDays: 0.318,
        color: '#78716c',
        textureType: 'rocky',
        description: 'Doomed inner moon orbiting closer to its primary than any other moon.',
        diameterKm: 22.2,
        orbitalPeriodDays: 0.32,
        discoveryYear: '1877 (Asaph Hall)',
        notableFact: 'Orbits Mars 3 times per day and is slowly spiraling toward destruction in ~50M years.'
      },
      {
        id: 'deimos',
        name: 'Deimos',
        radius: 0.07,
        orbitRadius: 1.8,
        periodDays: 1.26,
        color: '#a8a29e',
        textureType: 'rocky',
        description: 'Smooth, crater-filled outer captured asteroid moon.',
        diameterKm: 12.4,
        orbitalPeriodDays: 1.26,
        discoveryYear: '1877 (Asaph Hall)',
        notableFact: 'Escaping orbital gravity speed is only 20 km/h (12 mph).'
      }
    ],
    missions: [
      { name: 'Perseverance & Ingenuity', agency: 'NASA', year: '2021–Present', type: 'Rover', description: 'Searching for biosignatures in Jezero Crater and pioneering powered flight on Mars.' },
      { name: 'Curiosity Rover', agency: 'NASA', year: '2012–Present', type: 'Rover', description: 'Exploring Gale Crater, proving Mars once had habitable freshwater lakes.' },
      { name: 'Tianwen-1 & Zhurong', agency: 'CNSA', year: '2021–Present', type: 'Rover', description: 'China’s first successful Mars orbiter and rover mission in Utopia Planitia.' },
      { name: 'Mars Express & TGO', agency: 'ESA/Roscosmos', year: '2003–Present', type: 'Orbiter', description: 'Detecting subsurface water ice deposits and trace methane in the atmosphere.' }
    ],
    interestingFacts: [
      'Home to Olympus Mons (21.9 km high), the tallest volcano in the Solar System.',
      'Valles Marineris canyon is over 4,000 km long and up to 7 km deep.',
      'Sunsets on Mars appear distinctly blue due to fine dust scattering light.'
    ]
  },

  asteroid_belt: {
    id: 'asteroid_belt',
    name: 'Main Asteroid Belt',
    category: 'asteroid_belt',
    semiMajorAxisAU: 2.7,
    eccentricity: 0.08,
    inclinationDeg: 7.5,
    orbitalPeriodDays: 1600,
    rotationPeriodHours: 9.0,
    axialTiltDeg: 4.0,
    radiusScene: 0.9,
    diameterKm: 940, // Ceres diameter as prime reference
    massKg: '~2.4 × 10²¹ kg (3% of Earth Moon)',
    gravityMps2: 0.28,
    meanTempC: -100,
    color: '#d97706',
    orbitColor: '#78350f',
    description: 'Vast reservoir of primitive planetesimals between Mars and Jupiter.',
    detailedOverview:
      'The Main Asteroid Belt contains millions of rocky and metallic remnants left over from the formation of the Solar System 4.6 billion years ago. Jupiter’s massive gravitational resonance prevented these planetesimals from accreting into a full planet. Ceres makes up roughly 30% of the belt’s entire mass.',
    atmosphere: [
      { name: 'Exosphere / Trace Water Vapor (Ceres)', percentage: 100 }
    ],
    moons: [],
    missions: [
      { name: 'Dawn', agency: 'NASA', year: '2007–2018', type: 'Orbiter', description: 'Historic mission orbiting both Vesta and dwarf planet Ceres, discovering bright sodium carbonate spots in Occator Crater.' },
      { name: 'Psyche', agency: 'NASA', year: '2023–Present', type: 'Orbiter', description: 'En route to 16 Psyche, a unique metallic asteroid believed to be an exposed protoplanetary core.' },
      { name: 'Lucy', agency: 'NASA', year: '2021–Present', type: 'Flyby', description: 'Visiting Main Belt asteroid Dinkinesh and 8 Jupiter Trojan asteroids.' }
    ],
    interestingFacts: [
      'Total mass of all asteroids in the belt combined is less than 4% the mass of Earth’s Moon.',
      'Spacecraft navigate the belt easily: average distance between large asteroids is over 1 million km.',
      'Dwarf planet Ceres contains more water ice in its mantle than all fresh water on Earth.'
    ]
  },

  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'gas_giant',
    semiMajorAxisAU: 3.2, // Scaled for visual coherence (true: 5.204 AU)
    eccentricity: 0.0489,
    inclinationDeg: 1.3,
    orbitalPeriodDays: 4332.6, // 11.86 years
    rotationPeriodHours: 9.925, // Fastest rotation of all planets
    axialTiltDeg: 3.13,
    radiusScene: 1.65,
    diameterKm: 139820,
    massKg: '1.898 × 10²⁷ kg (317.8 Earths, 2.5× all other planets)',
    gravityMps2: 24.79,
    meanTempC: -110,
    color: '#fbbf24',
    orbitColor: '#d97706',
    description: 'King of the Planets, featuring the Great Red Spot and 95 known moons.',
    detailedOverview:
      'Jupiter is the colossal giant of the Solar System. Composed primarily of hydrogen and helium, it lacks a solid surface. Its iconic Great Red Spot is a persistent anticyclonic storm larger than Earth that has raged for at least 350 years. Its magnetic field is 20,000 times stronger than Earth’s.',
    atmosphere: [
      { name: 'Hydrogen (H₂)', percentage: 89.8 },
      { name: 'Helium (He)', percentage: 10.2 },
      { name: 'Methane (CH₄)', percentage: 0.3 },
      { name: 'Ammonia (NH₃)', percentage: 0.026 },
      { name: 'Hydrogen Deuteride', percentage: 0.003 }
    ],
    rings: {
      innerRadius: 1.85,
      outerRadius: 2.3,
      color: '#f59e0b',
      opacity: 0.2
    },
    moons: [
      {
        id: 'io',
        name: 'Io',
        radius: 0.22,
        orbitRadius: 2.5,
        periodDays: 1.77,
        color: '#eab308',
        textureType: 'io',
        description: 'Most volcanically active world in the Solar System with over 400 active volcanoes.',
        diameterKm: 3643,
        orbitalPeriodDays: 1.77,
        discoveryYear: '1610 (Galileo Galilei)',
        notableFact: 'Tidal forces from Jupiter and Europa generate constant volcanic eruptions of molten sulfur.'
      },
      {
        id: 'europa',
        name: 'Europa',
        radius: 0.2,
        orbitRadius: 3.2,
        periodDays: 3.55,
        color: '#93c5fd',
        textureType: 'europa',
        description: 'Smooth icy crust concealing a global subsurface liquid ocean holding 2× Earth’s water.',
        diameterKm: 3122,
        orbitalPeriodDays: 3.55,
        discoveryYear: '1610 (Galileo Galilei)',
        notableFact: 'Prime target in the search for extraterrestrial life, visited by NASA Europa Clipper.'
      },
      {
        id: 'ganymede',
        name: 'Ganymede',
        radius: 0.31,
        orbitRadius: 4.1,
        periodDays: 7.15,
        color: '#a3a3a3',
        textureType: 'ganymede',
        description: 'Largest moon in the Solar System, larger than planet Mercury, with its own magnetic field.',
        diameterKm: 5268,
        orbitalPeriodDays: 7.15,
        discoveryYear: '1610 (Galileo Galilei)',
        notableFact: 'Only moon known to possess a generated magnetic dynamo and subsurface saltwater ocean.'
      },
      {
        id: 'callisto',
        name: 'Callisto',
        radius: 0.29,
        orbitRadius: 5.1,
        periodDays: 16.69,
        color: '#71717a',
        textureType: 'callisto',
        description: 'Most heavily cratered object in the Solar System, featuring ancient ice-rock crust.',
        diameterKm: 4821,
        orbitalPeriodDays: 16.69,
        discoveryYear: '1610 (Galileo Galilei)',
        notableFact: 'Surface has remained unchanged by tectonic or volcanic activity for over 4 billion years.'
      }
    ],
    missions: [
      { name: 'Juno', agency: 'NASA', year: '2016–Present', type: 'Orbiter', description: 'Polar orbiter probing deep interior, core composition, ammonia clouds, and polar auroral cyclones.' },
      { name: 'Galileo', agency: 'NASA', year: '1995–2003', type: 'Orbiter', description: 'First dedicated Jupiter orbiter, dropped atmospheric probe and confirmed Europa subsurface ocean.' },
      { name: 'JUICE (JUpiter ICy moons Explorer)', agency: 'ESA', year: '2023–Present', type: 'Orbiter', description: 'En route to conduct detailed flybys of Europa and Callisto before entering orbit around Ganymede.' },
      { name: 'Europa Clipper', agency: 'NASA', year: '2024–Present', type: 'Orbiter', description: 'Dedicated astrobiology mission equipped with ice-penetrating radar to study Europa’s habitability.' }
    ],
    interestingFacts: [
      'Rotates once every 9 hours and 55 minutes, causing a noticeable equatorial bulge.',
      'The Great Red Spot could easily swallow the entire Earth with room to spare.',
      'Acts as the solar system’s gravitational vacuum cleaner, capturing comets that might otherwise impact Earth.'
    ]
  },

  saturn: {
    id: 'saturn',
    name: 'Saturn',
    category: 'gas_giant',
    semiMajorAxisAU: 4.6, // Scaled for visual coherence (true: 9.582 AU)
    eccentricity: 0.0565,
    inclinationDeg: 2.49,
    orbitalPeriodDays: 10759.2, // 29.45 years
    rotationPeriodHours: 10.656,
    axialTiltDeg: 26.73,
    radiusScene: 1.38,
    diameterKm: 116460,
    massKg: '5.683 × 10²⁶ kg (95.2 Earths)',
    gravityMps2: 10.44,
    meanTempC: -140,
    color: '#fde047',
    orbitColor: '#ca8a04',
    description: 'Jewel of the Solar System, renowned for spectacular rings and 146 moons.',
    detailedOverview:
      'Saturn is the second-largest planet in our solar system. It is uniquely less dense than water (0.687 g/cm³). Its dazzling ring system spans up to 282,000 kilometers across, yet is astonishingly thin — averaging only 10 to 30 meters thick, composed of 99% pure water ice particles.',
    atmosphere: [
      { name: 'Hydrogen (H₂)', percentage: 96.3 },
      { name: 'Helium (He)', percentage: 3.25 },
      { name: 'Methane (CH₄)', percentage: 0.45 },
      { name: 'Ammonia (NH₃)', percentage: 0.0125 }
    ],
    rings: {
      innerRadius: 1.7,
      outerRadius: 3.2,
      color: '#e2d4a8',
      opacity: 0.9,
      tiltDeg: 26.73
    },
    moons: [
      {
        id: 'titan',
        name: 'Titan',
        radius: 0.3,
        orbitRadius: 4.4,
        periodDays: 15.95,
        color: '#f97316',
        textureType: 'titan',
        description: 'Only moon with a dense atmosphere and liquid methane-ethane rivers, lakes, and seas.',
        diameterKm: 5149,
        orbitalPeriodDays: 15.95,
        discoveryYear: '1655 (Christiaan Huygens)',
        notableFact: 'Surface pressure is 1.5× Earth’s; possesses an active hydrologic cycle powered by liquid hydrocarbons.'
      },
      {
        id: 'enceladus',
        name: 'Enceladus',
        radius: 0.12,
        orbitRadius: 2.5,
        periodDays: 1.37,
        color: '#ffffff',
        textureType: 'enceladus',
        description: 'Pristine icy moon ejecting cryovolcanic plumes from warm hydrothermal vents.',
        diameterKm: 504,
        orbitalPeriodDays: 1.37,
        discoveryYear: '1789 (William Herschel)',
        notableFact: 'South polar tiger stripes spray water vapor, salts, and organics directly into Saturn’s E ring.'
      },
      {
        id: 'mimas',
        name: 'Mimas',
        radius: 0.09,
        orbitRadius: 1.95,
        periodDays: 0.94,
        color: '#94a3b8',
        textureType: 'mimas',
        description: 'Heavily cratered moon resembling the Death Star due to the giant 130 km Herschel Crater.',
        diameterKm: 396,
        orbitalPeriodDays: 0.94,
        discoveryYear: '1789 (William Herschel)',
        notableFact: 'Impact that formed Herschel crater nearly shattered the entire moon to pieces.'
      },
      {
        id: 'rhea',
        name: 'Rhea',
        radius: 0.14,
        orbitRadius: 3.4,
        periodDays: 4.52,
        color: '#cbd5e1',
        textureType: 'moon',
        description: 'Second largest moon of Saturn, composed of a homogeneous 75% ice and 25% rock sphere.',
        diameterKm: 1527,
        orbitalPeriodDays: 4.52,
        discoveryYear: '1672 (Giovanni Cassini)',
        notableFact: 'Discovered to possess a tenuous oxygen and carbon dioxide exosphere.'
      }
    ],
    missions: [
      { name: 'Cassini-Huygens', agency: 'NASA/ESA/ASI', year: '2004–2017', type: 'Orbiter', description: '13-year flagship mission that landed the Huygens probe on Titan and flew through Enceladus plumes.' },
      { name: 'Voyager 1 & 2', agency: 'NASA', year: '1980–1981', type: 'Flyby', description: 'Revealed intricate ringlet structure, spokes in rings, and Titan’s thick nitrogen atmosphere.' },
      { name: 'Dragonfly', agency: 'NASA', year: '2028+ (Planned)', type: 'Lander', description: 'Rotorcraft drone mission to fly between landing sites across the dunes of Titan.' }
    ],
    interestingFacts: [
      'Would float in water if you had a bathtub large enough to hold it (density 0.687 g/cm³).',
      'The rings are estimated to be relatively young — only 10 to 100 million years old.',
      'Features a persistent geometric hexagonal jet stream at its north pole spanning 30,000 km.'
    ]
  },

  uranus: {
    id: 'uranus',
    name: 'Uranus',
    category: 'ice_giant',
    semiMajorAxisAU: 6.0, // Scaled for visual coherence (true: 19.19 AU)
    eccentricity: 0.0463,
    inclinationDeg: 0.77,
    orbitalPeriodDays: 30685.4, // 84.0 years
    rotationPeriodHours: -17.24, // Retrograde
    axialTiltDeg: 97.77, // Extreme side roll
    radiusScene: 1.05,
    diameterKm: 50724,
    massKg: '8.681 × 10²⁵ kg (14.5 Earths)',
    gravityMps2: 8.69,
    meanTempC: -197, // Coldest planetary atmosphere (-224°C record)
    color: '#38bdf8',
    orbitColor: '#0284c7',
    description: 'Tilted ice giant rotating on its side with faint vertical rings.',
    detailedOverview:
      'Uranus is an ice giant composed of water, methane, and ammonia ices surrounding a small rocky core. Methane in its upper atmosphere absorbs red light, giving it a serene cyan-aquamarine hue. Its extreme 98° axial tilt causes 42-year long summers and winters at the poles.',
    atmosphere: [
      { name: 'Hydrogen (H₂)', percentage: 83.0 },
      { name: 'Helium (He)', percentage: 15.0 },
      { name: 'Methane (CH₄)', percentage: 2.3 },
      { name: 'Hydrogen Deuteride', percentage: 0.009 }
    ],
    rings: {
      innerRadius: 1.35,
      outerRadius: 1.85,
      color: '#7dd3fc',
      opacity: 0.35,
      tiltDeg: 97.77
    },
    moons: [
      {
        id: 'titania',
        name: 'Titania',
        radius: 0.16,
        orbitRadius: 2.8,
        periodDays: 8.7,
        color: '#94a3b8',
        textureType: 'moon',
        description: 'Largest moon of Uranus, carved by massive fault valleys and grabens.',
        diameterKm: 1578,
        orbitalPeriodDays: 8.7,
        discoveryYear: '1787 (William Herschel)',
        notableFact: 'Features Messina Chasma, a canyon system 1,500 km long.'
      },
      {
        id: 'oberon',
        name: 'Oberon',
        radius: 0.15,
        orbitRadius: 3.5,
        periodDays: 13.46,
        color: '#64748b',
        textureType: 'callisto',
        description: 'Outermost major moon of Uranus with dark crater floors and mysterious central peaks.',
        diameterKm: 1522,
        orbitalPeriodDays: 13.46,
        discoveryYear: '1787 (William Herschel)',
        notableFact: 'Possesses a mountain peak rising 11 km above the surrounding plains.'
      },
      {
        id: 'miranda',
        name: 'Miranda',
        radius: 0.1,
        orbitRadius: 1.8,
        periodDays: 1.41,
        color: '#e2e8f0',
        textureType: 'europa',
        description: 'Frankenstein moon with extreme chaotic terrain and the tallest cliff in the solar system.',
        diameterKm: 471,
        orbitalPeriodDays: 1.41,
        discoveryYear: '1948 (Gerard Kuiper)',
        notableFact: 'Verona Rupes is a sheer cliff 20 km (12 miles) high; a fall would take over 12 minutes.'
      }
    ],
    missions: [
      { name: 'Voyager 2', agency: 'NASA', year: '1986', type: 'Flyby', description: 'Only spacecraft to visit Uranus, discovering 10 new moons, 2 rings, and measuring its tilted magnetic field.' }
    ],
    interestingFacts: [
      'Rolls around the Sun like a ball due to its 97.8° tilt, likely caused by an ancient collision with an Earth-sized protoplanet.',
      'Has the coldest recorded planetary atmosphere in the Solar System at -224°C (-371°F).',
      'All 27 moons are named after characters from William Shakespeare and Alexander Pope.'
    ]
  },

  neptune: {
    id: 'neptune',
    name: 'Neptune',
    category: 'ice_giant',
    semiMajorAxisAU: 7.4, // Scaled for visual coherence (true: 30.07 AU)
    eccentricity: 0.0086,
    inclinationDeg: 1.77,
    orbitalPeriodDays: 60190.0, // 164.8 years
    rotationPeriodHours: 16.11,
    axialTiltDeg: 28.32,
    radiusScene: 1.0,
    diameterKm: 49244,
    massKg: '1.024 × 10²⁶ kg (17.15 Earths)',
    gravityMps2: 11.15,
    meanTempC: -201,
    color: '#3b82f6',
    orbitColor: '#1d4ed8',
    description: 'Vibrant cobalt ice giant battered by supersonic 2,100 km/h winds.',
    detailedOverview:
      'Neptune is the outermost major planet. Its vivid azure blue color results from atmospheric methane interacting with an unknown chromophore. Despite being 30 AU from the Sun, Neptune possesses the most violent storm systems and supersonic wind speeds in the Solar System.',
    atmosphere: [
      { name: 'Hydrogen (H₂)', percentage: 80.0 },
      { name: 'Helium (He)', percentage: 19.0 },
      { name: 'Methane (CH₄)', percentage: 1.5 },
      { name: 'Hydrogen Deuteride', percentage: 0.019 }
    ],
    rings: {
      innerRadius: 1.25,
      outerRadius: 1.6,
      color: '#60a5fa',
      opacity: 0.25,
      tiltDeg: 28.32
    },
    moons: [
      {
        id: 'triton',
        name: 'Triton',
        radius: 0.22,
        orbitRadius: 2.6,
        periodDays: -5.877, // Retrograde orbit
        color: '#bfdbfe',
        textureType: 'triton',
        description: 'Giant captured Kuiper Belt moon with active nitrogen cryovolcanoes and retrograde orbit.',
        diameterKm: 2706,
        orbitalPeriodDays: 5.88,
        discoveryYear: '1846 (William Lassell)',
        notableFact: 'Only large moon in the solar system that orbits in the opposite direction of its planet’s rotation.'
      }
    ],
    missions: [
      { name: 'Voyager 2', agency: 'NASA', year: '1989', type: 'Flyby', description: 'Passed within 4,950 km of Neptune’s north pole, discovering the Great Dark Spot and geysers on Triton.' }
    ],
    interestingFacts: [
      'Winds reach speeds over 2,100 km/h (1,300 mph) — faster than the speed of sound on Earth.',
      'Triton was likely a dwarf planet captured from the Kuiper Belt by Neptune’s immense gravity.',
      'Took 165 years to complete its first full orbit since discovery in 1846, completing it in 2011.'
    ]
  },

  pluto: {
    id: 'pluto',
    name: 'Pluto',
    category: 'dwarf_planet',
    semiMajorAxisAU: 8.8, // Scaled for visual coherence (true: 39.48 AU)
    eccentricity: 0.2488,
    inclinationDeg: 17.16,
    orbitalPeriodDays: 90560.0, // 248.0 years
    rotationPeriodHours: -153.29, // 6.38 Earth days retrograde
    axialTiltDeg: 122.53,
    radiusScene: 0.35,
    diameterKm: 2376,
    massKg: '1.303 × 10²² kg (0.0022 Earths)',
    gravityMps2: 0.62,
    meanTempC: -229,
    color: '#f87171',
    orbitColor: '#b91c1c',
    description: 'Binary dwarf planet world of nitrogen glaciers and the iconic Tombaugh Regio heart.',
    detailedOverview:
      'Once classified as the ninth planet, Pluto is the largest known member of the Kuiper Belt. In 2015, NASA’s New Horizons revealed a surprisingly active world with towering water-ice mountains, glaciers of frozen nitrogen, methane dunes, and a hazy blue atmosphere.',
    atmosphere: [
      { name: 'Nitrogen (N₂)', percentage: 99.0 },
      { name: 'Methane (CH₄)', percentage: 0.5 },
      { name: 'Carbon Monoxide (CO)', percentage: 0.5 }
    ],
    moons: [
      {
        id: 'charon',
        name: 'Charon',
        radius: 0.18,
        orbitRadius: 1.2,
        periodDays: 6.387,
        color: '#94a3b8',
        textureType: 'rocky',
        description: 'Pluto’s massive companion; together they form a mutually tidally locked binary system.',
        diameterKm: 1212,
        orbitalPeriodDays: 6.39,
        discoveryYear: '1978 (James Christy)',
        notableFact: 'Barycenter lies outside of Pluto itself — making it effectively a binary dwarf planet pair.'
      }
    ],
    missions: [
      { name: 'New Horizons', agency: 'NASA', year: '2015', type: 'Flyby', description: 'Historic high-speed flyby capturing breathtaking images of Tombaugh Regio and Charon’s red north pole (Mordor Macula).' }
    ],
    interestingFacts: [
      'The heart-shaped glacier Sputnik Planitia is a vast 1,000 km basin of actively convecting nitrogen ice.',
      'Pluto and Charon are mutually tidally locked — always showing the exact same face to each other.',
      'Its orbit is tilted 17° and so eccentric that for 20 years of its 248-year orbit, it is closer to the Sun than Neptune.'
    ]
  }
};
