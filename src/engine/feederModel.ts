export type ClusterId = 'patia' | 'saheed-nagar' | 'khandagiri' | 'chandrasekharpur';

export type ScenarioId = 'normal' | 'summer-noon' | 'monsoon-cloudburst' | 'future-2030' | 'cyclone-prep';

export interface ClusterFeeder {
  id: ClusterId;
  name: string;
  zoneType: string;
  baseLoadKw: number;
  rooftopPvKw: number;
  bessCapacityKwh: number;
  evHubKw: number;
  hostingCapacityKw: number;
  households: number;
  x: number; // Relative map X (0-100)
  y: number; // Relative map Y (0-100)
}

export const BHUBANESWAR_CLUSTERS: ClusterFeeder[] = [
  {
    id: 'patia',
    name: 'Patia',
    zoneType: 'IT & EV Hub',
    baseLoadKw: 1850,
    rooftopPvKw: 2400,
    bessCapacityKwh: 800,
    evHubKw: 650,
    hostingCapacityKw: 2900,
    households: 14200,
    x: 68,
    y: 22,
  },
  {
    id: 'saheed-nagar',
    name: 'Saheed Nagar',
    zoneType: 'Dense Residential',
    baseLoadKw: 1420,
    rooftopPvKw: 2150,
    bessCapacityKwh: 500,
    evHubKw: 220,
    hostingCapacityKw: 2300,
    households: 16800,
    x: 56,
    y: 54,
  },
  {
    id: 'khandagiri',
    name: 'Khandagiri',
    zoneType: 'Mixed Commercial',
    baseLoadKw: 1600,
    rooftopPvKw: 1450,
    bessCapacityKwh: 450,
    evHubKw: 180,
    hostingCapacityKw: 2100,
    households: 11500,
    x: 24,
    y: 68,
  },
  {
    id: 'chandrasekharpur',
    name: 'Chandrasekharpur',
    zoneType: 'Suburban Institutional',
    baseLoadKw: 1300,
    rooftopPvKw: 1750,
    bessCapacityKwh: 600,
    evHubKw: 310,
    hostingCapacityKw: 2450,
    households: 12900,
    x: 38,
    y: 30,
  },
];

export const SCENARIO_PRESETS: Record<
  ScenarioId,
  { label: string; irradianceFactor: number; cloudRampPct: number; pvScale: number; loadScale: number; description: string }
> = {
  normal: {
    label: 'Live / Normal Day',
    irradianceFactor: 0.78,
    cloudRampPct: -12,
    pvScale: 1.0,
    loadScale: 1.0,
    description: 'Standard Bhubaneswar afternoon with light scattered clouds.',
  },
  'summer-noon': {
    label: 'Summer Noon Overvoltage',
    irradianceFactor: 1.05,
    cloudRampPct: 0,
    pvScale: 1.25,
    loadScale: 0.85,
    description: 'Peak 12:30 PM solar export pushing feeder tail buses above 1.05 p.u.',
  },
  'monsoon-cloudburst': {
    label: 'Monsoon Cloudburst (-60%)',
    irradianceFactor: 0.35,
    cloudRampPct: -60,
    pvScale: 1.0,
    loadScale: 1.12,
    description: 'Rapid convective cloud cover causing 60% PV ramp-down in 4 minutes.',
  },
  'future-2030': {
    label: '2030 2x Solar Growth',
    irradianceFactor: 0.95,
    cloudRampPct: -25,
    pvScale: 2.0,
    loadScale: 1.2,
    description: 'Double rooftop PV + EV adoption stress-testing transformer thermal limits.',
  },
  'cyclone-prep': {
    label: 'Cyclone Resilience Mode',
    irradianceFactor: 0.42,
    cloudRampPct: -45,
    pvScale: 0.8,
    loadScale: 0.75,
    description: 'Pre-islanded microgrid mode prioritizing hospitals & telecom towers.',
  },
};
