import { z } from 'zod';
import type { DistrictData } from '@/shared/types/district.types';
import { callEdge } from './edgeClient';

const DistrictsSchema = z.array(z.looseObject({ id: z.union([z.string(), z.number()]) }));
const SearchSchema = z.object({ districts: DistrictsSchema, total: z.int().nonnegative(), originalTotal: z.int().nonnegative() });

export const fetchDistrictSearch = async (country: string, city: string, filters: Record<string, unknown>, signal?: AbortSignal): Promise<{ districts: DistrictData[]; total: number; originalTotal: number }> =>
  SearchSchema.parse(await callEdge('get-districts', {
    body: { country, city, filters: JSON.stringify(filters), includeTotals: true }, signal,
  }));

export const fetchDistrictsWithFilters = async (country: string, city: string, signal?: AbortSignal, filters?: Record<string, unknown>): Promise<DistrictData[]> =>
  DistrictsSchema.parse(await callEdge('get-districts', {
    body: { country, city, filters: filters ? JSON.stringify(filters) : 'true' }, signal,
  }));

export const fetchDistrictsByIds = async (ids: (string | number)[]): Promise<DistrictData[]> =>
  ids.length === 0 ? [] : DistrictsSchema.parse(await callEdge('get-districts', { body: { ids: ids.join(','), filters: 'true' } }));
