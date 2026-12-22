import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

const COUNT_SUFFIX = '_count';
const DEFAULT_EMOJI = '📍';

// The parser stores POI types without the suffix ("schools"), the field config with it ("schools_count").
const getTypeVariants = (type: string) => ({
  withCount: type.endsWith(COUNT_SUFFIX) ? type : `${type}${COUNT_SUFFIX}`,
  withoutCount: type.replace(COUNT_SUFFIX, ''),
});

export const getPoiEmoji = (type: string, config: DynamicDistrictConfig | null): string => {
  if (!config || !type) return DEFAULT_EMOJI;
  const { withCount, withoutCount } = getTypeVariants(type);
  for (const category of Object.values(config)) {
    const field = category.fields.find(f => f.dbKey === withCount || f.dbKey === withoutCount);
    if (field?.icon) return field.icon;
  }
  return DEFAULT_EMOJI;
};

/** Translation keys to try in order, and the label to use when none of them exists. */
export const getPoiLabel = (type: string): { keys: string[]; defaultValue: string } => {
  const { withCount, withoutCount } = getTypeVariants(type || 'default');
  return {
    keys: [`common.fields.${withCount}`, withCount, `common.fields.${withoutCount}`, withoutCount],
    defaultValue: withoutCount,
  };
};
