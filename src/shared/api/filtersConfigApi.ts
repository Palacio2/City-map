import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import { callEdge } from './edgeClient';

export const isFiltersConfig = (data: unknown): data is DynamicDistrictConfig =>
  Boolean(data) && typeof data === 'object' && !Array.isArray(data)
  && Object.values(data as DynamicDistrictConfig).every(category => category && Array.isArray(category.fields)
    && category.fields.every(field => field && typeof field.dbKey === 'string'
      && typeof field.isPremiumField === 'boolean' && typeof field.isRealtorOnly === 'boolean'));

export const fetchFiltersConfig = async (signal: AbortSignal): Promise<DynamicDistrictConfig> => {
  const data = await callEdge('get-filters-config', { method: 'GET', signal });
  if (!isFiltersConfig(data)) throw new Error('Invalid filters configuration');
  return data;
};
