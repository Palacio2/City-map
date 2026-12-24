import type { ParserConfig } from '../types';

export const DEFAULT_PARSER_CONFIG: ParserConfig = { useOSM: true, useWAQI: true, useGUS: true, useRCN: true, useOtodom: true };

export const PARSER_STEPS = { location: 1, districts: 2, parameters: 3, results: 4 } as const;
