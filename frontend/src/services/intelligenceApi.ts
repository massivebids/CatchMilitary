
import type {
  Article,
  ArticleCategory,
  ArticleSource,
  ChokepointItem,
  CountryDossier,
  CountrySummary,
  GlobeLocation,
  GlobePreset,
  HotspotOverlay,
  PaginatedArticles,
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

export type ArticleStatus =
  | 'automatic'
  | 'review'
  | 'unclassified'
  | 'rejected';

export type PublicationStatus =
  | 'published'
  | 'pending'
  | 'unpublished';

export interface ArticleFilters {
  page?: number;
  limit?: number;
  category?: number;
  source?: number;
  q?: string;
  status?: ArticleStatus;
  publicationStatus?: PublicationStatus;
}

function buildQuery(
  params: Record<string, string | number | undefined>
): string {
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

export function fetchGlobeData(
  sector?: SectorId
): Promise<GlobeDataResponse> {
  return apiRequest<GlobeDataResponse>(
    `/globe/locations${buildQuery({ sector })}`
  );
}

export function fetchCountries(params: {
  q?: string;
  theatre?: TheatreId;
  sector?: SectorId;
  window?: TemporalWindowId;
}): Promise<CountrySummary[]> {
  return apiRequest<CountrySummary[]>(
    `/countries${buildQuery(params)}`
  );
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
  return apiRequest<TimelineDataResponse>(
    `/timeline${buildQuery(params)}`
  );
}

export function subscribeNewsletter(
  email: string
): Promise<NewsletterSubscribeResponse> {
  return apiRequest<NewsletterSubscribeResponse>(
    '/newsletter/subscribe',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  );
}

// Article API

export function fetchArticles(
  filters: ArticleFilters = {}
): Promise<PaginatedArticles> {
  return apiRequest<PaginatedArticles>(
    `/articles${buildQuery({
      page: filters.page,
      limit: filters.limit,
      category: filters.category,
      source: filters.source,
      q: filters.q,
      status: filters.status,
      publicationStatus: filters.publicationStatus,
    })}`
  );
}

export function fetchArticleById(id: number): Promise<Article> {
  return apiRequest<Article>(`/articles/${id}`);
}

export function fetchArticleCategories(): Promise<ArticleCategory[]> {
  return apiRequest<ArticleCategory[]>('/articles/categories');
}

export function fetchArticleSources(): Promise<ArticleSource[]> {
  return apiRequest<ArticleSource[]>('/articles/sources');
}

export function approveArticle(id: number): Promise<Article> {
  return apiRequest<Article>(`/articles/${id}/approve`, {
    method: 'PATCH',
  });
}

export function rejectArticle(id: number): Promise<Article> {
  return apiRequest<Article>(`/articles/${id}/reject`, {
    method: 'PATCH',
  });
}

export function classifyArticle(
  id: number,
  categoryId: number
): Promise<Article> {
  return apiRequest<Article>(`/articles/${id}/classify`, {
    method: 'PATCH',
    body: JSON.stringify({ categoryId }),
  });
}