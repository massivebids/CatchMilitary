
import type {
  StrategicLocation,
  StrategicLocationType,
  LocationVerificationStatus,
} from '../types';

import { apiRequest } from './apiClient';

export interface StrategicLocationFilters {
  type?: StrategicLocationType;
  sector?: string;
  entityId?: string;
  verificationStatus?: LocationVerificationStatus;
}

export async function getStrategicLocations(
  filters: StrategicLocationFilters = {}
): Promise<StrategicLocation[]> {
  const params = new URLSearchParams();

  if (filters.type) {
    params.set('type', filters.type);
  }

  if (filters.sector) {
    params.set('sector', filters.sector);
  }

  if (filters.entityId) {
    params.set('entityId', filters.entityId);
  }

  if (filters.verificationStatus) {
    params.set('verificationStatus', filters.verificationStatus);
  }

  const queryString = params.toString();

  const endpoint = queryString
    ? `/strategic-locations?${queryString}`
    : '/strategic-locations';

  return apiRequest<StrategicLocation[]>(endpoint);
}