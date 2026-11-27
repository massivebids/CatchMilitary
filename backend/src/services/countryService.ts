import { COUNTRY_DOSSIERS } from '../models/demoData';
import type {
  CountryDossier,
  CountrySummary,
  SectorId,
  TemporalWindowId,
  TheatreId,
} from '../types';

export interface CountryFilterOptions {
  q?: string;
  theatre?: TheatreId;
  sector?: SectorId;
  window?: TemporalWindowId;
}

const WINDOW_RANK: Record<Exclude<TemporalWindowId, 'custom'>, number> = {
  today: 1,
  '7d': 2,
  '30d': 3,
};

function matchesWindow(
  dispatchWindow: Exclude<TemporalWindowId, 'custom'>,
  requestedWindow?: TemporalWindowId
): boolean {
  if (!requestedWindow || requestedWindow === 'custom') {
    return true;
  }
  return WINDOW_RANK[dispatchWindow] <= WINDOW_RANK[requestedWindow];
}

export function listCountries(filters: CountryFilterOptions): CountrySummary[] {
  const query = filters.q?.trim().toLowerCase() ?? '';

  return COUNTRY_DOSSIERS.filter((country) => {
    if (filters.theatre && country.theatre !== filters.theatre) {
      return false;
    }

    if (query.length > 0) {
      const searchable = [
        country.name,
        country.formalName,
        country.code,
        country.theatre,
        country.tagline,
        ...country.industrialNodes,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    if (filters.sector && filters.sector !== 'all') {
      const hasMatchingDispatch = country.dispatches.some(
        (dispatch) => dispatch.sector === filters.sector
      );
      if (!hasMatchingDispatch && query.length === 0) {
        return true;
      }
    }

    return true;
  }).map((country) => {
    const filteredDispatches = country.dispatches.filter((dispatch) => {
      const sectorMatch =
        !filters.sector || filters.sector === 'all' || dispatch.sector === filters.sector;
      const windowMatch = matchesWindow(dispatch.window, filters.window);
      return sectorMatch && windowMatch;
    });

    return {
      id: country.id,
      code: country.code,
      name: country.name,
      formalName: country.formalName,
      theatre: country.theatre,
      coordinates: country.coordinates,
      statusLabel: country.statusLabel,
      statusTone: country.statusTone,
      dispatchCount: filteredDispatches.length,
    };
  });
}

export function getCountryDossier(
  countryId: string,
  sector?: SectorId,
  timeWindow?: TemporalWindowId
): CountryDossier | null {
  const found = COUNTRY_DOSSIERS.find(
    (item) => item.id.toLowerCase() === countryId.toLowerCase()
  );

  if (!found) {
    return null;
  }

  const filteredDispatches = found.dispatches.filter((dispatch) => {
    const sectorMatch = !sector || sector === 'all' || dispatch.sector === sector;
    const windowMatch = matchesWindow(dispatch.window, timeWindow);
    return sectorMatch && windowMatch;
  });

  return {
    ...found,
    dispatches: filteredDispatches,
  };
}
