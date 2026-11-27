import {
  CHOKEPOINTS,
  GLOBE_LOCATIONS,
  GLOBE_PRESETS,
  HOTSPOT_OVERLAYS,
  TELEMETRY_OVERVIEW,
} from '../models/demoData';
import type {
  ChokepointItem,
  GlobeLocation,
  GlobePreset,
  HotspotOverlay,
  SectorId,
  TelemetryOverview,
} from '../types';

export interface GlobeDataPayload {
  locations: GlobeLocation[];
  hotspots: HotspotOverlay[];
  chokepoints: ChokepointItem[];
  presets: GlobePreset[];
}

export function getTelemetryOverview(): TelemetryOverview {
  return TELEMETRY_OVERVIEW;
}

export function getGlobeData(sector?: SectorId): GlobeDataPayload {
  const locations =
    sector && sector !== 'all'
      ? GLOBE_LOCATIONS.filter((loc) => loc.sector === sector || loc.alert)
      : GLOBE_LOCATIONS;

  return {
    locations,
    hotspots: HOTSPOT_OVERLAYS,
    chokepoints: CHOKEPOINTS,
    presets: GLOBE_PRESETS,
  };
}
