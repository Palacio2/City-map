import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import { callEdge } from './edgeClient';

export const fetchFiltersConfig = async (signal: AbortSignal): Promise<DynamicDistrictConfig> => {
  const data = await callEdge('get-filters-config', { method: 'GET', signal }) as DynamicDistrictConfig | null;
  if (!data || typeof data !== 'object' || Array.isArray(data)
    || Object.values(data).some(category => !category || !Array.isArray(category.fields)
      || category.fields.some(field => !field || typeof field.dbKey !== 'string'
        || typeof field.isPremiumField !== 'boolean' || typeof field.isRealtorOnly !== 'boolean'))) {
    throw new Error('Invalid filters configuration');
  }
  return data;
};
