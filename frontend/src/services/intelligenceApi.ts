import type {
  ChokepointItem,
  CountryDossier,
  CountrySummary,
  GlobeLocation,
  GlobePreset,
  HotspotOverlay,
  SectorId,
  TelemetryOverview,
  TemporalWindowId,
  TheatreId,
  TimelineFeedEvent,
  TimelineMarker,
} from '../types';
import { apiRequest } from './apiClient';

export interface GlobeDataResponse {
  locations: GlobeLocation[];
  hotspots: HotspotOverlay[];
  chokepoints: ChokepointItem[];
  presets: GlobePreset[];
}

export interface TimelineDataResponse {
  positionPercent: number;
  markers: TimelineMarker[];
  events: TimelineFeedEvent[];
  activeMarkerId: string | null;
}

export interface NewsletterSubscribeResponse {
  email: string;
  subscribedAt: string;
  status: 'subscribed' | 'already_subscribed';
  deliverySchedule: string;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim() !== '') {
      search.set(key, String(value));
    }
  });
  const encoded = search.toString();
  return encoded ? `?${encoded}` : '';
}

export function fetchTelemetryOverview(): Promise<TelemetryOverview> {
  return apiRequest<TelemetryOverview>('/telemetry');
}

export function fetchGlobeData(sector?: SectorId): Promise<GlobeDataResponse> {
  return apiRequest<GlobeDataResponse>(`/globe/locations${buildQuery({ sector })}`);
}

export function fetchCountries(params: {
  q?: string;
  theatre?: TheatreId;
  sector?: SectorId;
  window?: TemporalWindowId;
}): Promise<CountrySummary[]> {
  return apiRequest<CountrySummary[]>(`/countries${buildQuery(params)}`);
}

export function fetchCountryDossier(
  countryId: string,
  params: { sector?: SectorId; window?: TemporalWindowId }
): Promise<CountryDossier> {
  return apiRequest<CountryDossier>(
    `/countries/${encodeURIComponent(countryId)}${buildQuery(params)}`
  );
}

export function fetchTimeline(params: {
  position?: number;
  sector?: SectorId;
  window?: TemporalWindowId;
}): Promise<TimelineDataResponse> {
  return apiRequest<TimelineDataResponse>(`/timeline${buildQuery(params)}`);
}

export function subscribeNewsletter(email: string): Promise<NewsletterSubscribeResponse> {
  return apiRequest<NewsletterSubscribeResponse>('/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
