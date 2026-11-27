export type TemporalWindowId = 'today' | '7d' | '30d' | 'custom';

export type SectorId =
  | 'all'
  | 'conflicts'
  | 'aviation'
  | 'naval'
  | 'drones'
  | 'hypersonic'
  | 'labs';

export type TheatreId =
  | 'indo-pacific'
  | 'europe-nato'
  | 'middle-east'
  | 'north-america-arctic';

export type GlobePresetId =
  | 'global'
  | 'indo-pacific'
  | 'europe'
  | 'middle-east'
  | 'americas';

export type MapProjection = 'WGS-84' | 'MERCATOR';

export interface GlobeLayersState {
  satelliteOrbits: boolean;
  eezMaritimeLimits: boolean;
  radarCoverageOverlays: boolean;
  strategicChokepoints: boolean;
}

export interface Coordinates {
  lat: number;
  lon: number;
  latLabel: string;
  lonLabel: string;
}

export interface StrategicMetric {
  label: string;
  value: string;
  sublabel: string;
  verified?: boolean;
  accent?: 'primary' | 'secondary' | 'neutral';
}

export interface DefenceDispatch {
  id: string;
  countryId: string;
  category: string;
  sector: SectorId;
  timeAgo: string;
  window: Exclude<TemporalWindowId, 'custom'>;
  headline: string;
  tags: string[];
  accent: 'primary' | 'secondary';
  summary: string;
  isDemoData: true;
}

export interface TheatreExercise {
  name: string;
  status: string;
  highlighted?: boolean;
}

export interface FlagPalette {
  type: 'tricolor-horizontal' | 'solid-badge';
  stripes?: [string, string, string];
  centerDot?: string;
  code: string;
  accentColor?: string;
}

export interface CountryDossier {
  id: string;
  code: string;
  name: string;
  formalName: string;
  theatre: TheatreId;
  tagline: string;
  verificationBadge: string;
  classification: string;
  coordinates: Coordinates;
  flag: FlagPalette;
  statusLabel?: string;
  statusTone?: 'active' | 'alert' | 'neutral';
  metrics: StrategicMetric[];
  industrialNodes: string[];
  dispatches: DefenceDispatch[];
  exercises: TheatreExercise[];
  dossierTabCount: number;
  overviewNotes: string;
  isDemoData: true;
}

export interface CountrySummary {
  id: string;
  code: string;
  name: string;
  formalName: string;
  theatre: TheatreId;
  coordinates: Coordinates;
  statusLabel?: string;
  statusTone?: 'active' | 'alert' | 'neutral';
  dispatchCount: number;
}

export interface GlobeLocation {
  id: string;
  countryId: string;
  name: string;
  lat: number;
  lon: number;
  color: string;
  size: number;
  alert: boolean;
  sector: SectorId;
}

export interface HotspotOverlay {
  id: string;
  countryId: string;
  code: string;
  label: string;
  tooltip: string;
  topPercent: number;
  leftPercent: number;
  tone: 'focus' | 'critical' | 'primary' | 'secondary';
  pulse?: boolean;
}

export interface ChokepointItem {
  id: string;
  countryId: string;
  name: string;
  coordinates: Coordinates;
}

export interface GlobePreset {
  id: GlobePresetId;
  label: string;
  lat: number;
  lon: number;
  zoom: number;
  autoRotate: boolean;
}

export interface TimelineMarker {
  id: string;
  positionPercent: number;
  timestampUtc: string;
  title: string;
  tone: 'outline' | 'tertiary' | 'primary' | 'secondary';
  pulse?: boolean;
  countryId: string;
  sector: SectorId;
  window: Exclude<TemporalWindowId, 'custom'>;
}

export interface TimelineFeedEvent {
  id: string;
  markerId: string;
  badge: string;
  timestampUtc: string;
  summary: string;
  tone: 'tertiary' | 'secondary' | 'primary';
  positionPercent: number;
  countryId: string;
  sector: SectorId;
  window: Exclude<TemporalWindowId, 'custom'>;
  isDemoData: true;
}

export interface TelemetryOverview {
  orbitalSyncStatus: string;
  altitudeKm: number;
  defconStatus: string;
  defconShort: string;
  networkStatus: string;
  liveAssetsTracked: number;
  sarRadarUptime: string;
  sarRadarPercent: number;
  sarRadarNote: string;
  sectorCounts: Record<SectorId, number>;
  temporalCounts: Record<Exclude<TemporalWindowId, 'custom'>, number>;
  breakingAlerts: {
    timestampUtc: string;
    primary: string;
    secondary: string;
  };
  isDemoData: true;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: {
    timestamp: string;
    demoData: true;
    note?: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}
