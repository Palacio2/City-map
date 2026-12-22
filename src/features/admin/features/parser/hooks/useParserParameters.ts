import { useState, useEffect, useMemo } from 'react';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { generatePropertyLink } from '@/features/admin/core/utils/countryHelpers';
import { getCountryConfig } from '@/features/admin/core/config/countryConfig';
import { useParserContext } from '../context/useParserContext';
import type { ParserConfig } from '../types';

type CountryFeature = keyof ReturnType<typeof getCountryConfig>['features'];

const SOURCE_FEATURES: Record<string, CountryFeature> = { api: 'hasWaqi', osm: 'hasOsm', gus: 'hasGus', scraper: 'hasOtodom' };

export function useParserParameters() {
    const { country, city, region, selectedDistricts } = useParserContext();
    const { fieldsConfig } = useDynamicFields();
    const { features } = useMemo(() => getCountryConfig(country?.name), [country]);

    const allMetrics = useMemo(() => fieldsConfig.filter(f => Boolean(f.is_osm)), [fieldsConfig]);

    const availableSources = useMemo(() => {
        const sources = new Set<string>();
        fieldsConfig.forEach(f => {
            const parserSource = typeof f.parser_config?.source === 'string' ? f.parser_config.source : '';
            const source = (parserSource || f.source_type || '').toLowerCase();
            if (source) sources.add(source === 'osm_pbf' ? 'osm' : source);
        });
        return Array.from(sources);
    }, [fieldsConfig]);

    const [scrapers, setScrapers] = useState<Record<string, boolean>>({});
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
    const [propertyUrls, setPropertyUrls] = useState<Record<string, string>>({});

    useEffect(() => {
        setScrapers(Object.fromEntries(availableSources.map(source => [source, true])));
        setPropertyUrls(Object.fromEntries(selectedDistricts.map(d => [d.id, generatePropertyLink(country?.name, city?.name, d.name, region)])));
        if (allMetrics.length > 0) setSelectedMetrics(allMetrics.map(m => m.key));
    }, [availableSources, selectedDistricts, country, city, region, allMetrics]);

    const useOtodom = features.hasOtodom && Boolean(scrapers.otodom || scrapers.scraper);
    const useOlx = features.hasOlx && Boolean(scrapers.olx);

    const getConfig = (): ParserConfig => ({
        useOSM: features.hasOsm && Boolean(scrapers.osm),
        useWAQI: features.hasWaqi && Boolean(scrapers.waqi || scrapers.api),
        useOtodom,
        useGUS: features.hasGus && Boolean(scrapers.gus),
        useOlx,
        useDerzhstat: features.hasDerzhstat && Boolean(scrapers.derzhstat),
        selectedMetrics,
        // The server accepts Otodom links only and rejects the whole run because of any other.
        propertyUrls: useOtodom ? propertyUrls : {}
    });

    return {
        visibleSources: availableSources.filter(source => !SOURCE_FEATURES[source] || features[SOURCE_FEATURES[source]]),
        scrapers,
        toggleScraper: (key: string) => setScrapers(prev => ({ ...prev, [key]: !prev[key] })),
        allMetrics,
        showMetrics: features.hasOsm && Boolean(scrapers.osm),
        selectedMetrics,
        toggleMetric: (key: string) => setSelectedMetrics(prev => prev.includes(key) ? prev.filter(m => m !== key) : [...prev, key]),
        showPropertyUrls: (useOtodom || useOlx) && selectedDistricts.length > 0,
        propertyUrls,
        setPropertyUrl: (districtId: string, url: string) => setPropertyUrls(prev => ({ ...prev, [districtId]: url })),
        getConfig
    };
}
