import { z } from 'zod/mini';
import type { DistrictData } from '@/shared/types/district.types';
import { callEdge } from './edgeClient';

const DistrictsSchema = z.array(z.looseObject({ id: z.union([z.string(), z.number()]) }));
const SearchSchema = z.object({ districts: DistrictsSchema, total: z.int().check(z.nonnegative()), originalTotal: z.int().check(z.nonnegative()) });

export const fetchDistrictSearch = async (country: string, city: string, filters: Record<string, unknown>, signal?: AbortSignal): Promise<{ districts: DistrictData[]; total: number; originalTotal: number }> =>
  SearchSchema.parse(await callEdge('get-districts', {
    body: { country, city, filters: JSON.stringify(filters), includeTotals: true }, signal,
  }));

export const fetchDistrictsWithFilters = async (country: string, city: string, signal?: AbortSignal, filters?: Record<string, unknown>): Promise<DistrictData[]> =>
  DistrictsSchema.parse(await callEdge('get-districts', {
    body: { country, city, filters: filters ? JSON.stringify(filters) : 'true' }, signal,
  }));

/** The server refuses a longer list. */
const MAX_IDS = 500;

export const fetchDistrictsByIds = async (ids: (string | number)[]): Promise<DistrictData[]> => {
  const parts = Array.from({ length: Math.ceil(ids.length / MAX_IDS) }, (_, index) => ids.slice(index * MAX_IDS, (index + 1) * MAX_IDS));
  const pages = await Promise.all(parts.map(async part =>
    DistrictsSchema.parse(await callEdge('get-districts', { body: { ids: part.join(','), filters: 'true' } }))));
  return pages.flat();
};
