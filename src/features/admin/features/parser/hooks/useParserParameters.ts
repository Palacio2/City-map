import { RENT_PRICES_ENABLED } from '@shared/siteConfig';
import { useState, useEffect, useMemo } from 'react';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { generatePropertyLink } from '@/features/admin/core/utils/countryHelpers';
import { getCountryConfig } from '@/features/admin/core/config/countryConfig';
import { useParserContext } from '../context/useParserContext';
import type { ParserConfig } from '../types';

type CountryFeature = keyof ReturnType<typeof getCountryConfig>['features'];

// Only sources that the parser server can run.
const SOURCE_FEATURES: Record<string, CountryFeature> = {
    api: 'hasWaqi', waqi: 'hasWaqi', osm: 'hasOsm', gus: 'hasGus', rcn: 'hasRcn', scraper: 'hasOtodom', otodom: 'hasOtodom'
};

export function useParserParameters() {
    const { country, city, region, selectedDistricts } = useParserContext();
    const { fieldsConfig } = useDynamicFields();
    const { features } = useMemo(() => getCountryConfig(country?.name), [country]);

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
    const [propertyUrls, setPropertyUrls] = useState<Record<string, string>>({});

    useEffect(() => {
        setScrapers(Object.fromEntries(availableSources.map(source => [source, true])));
        setPropertyUrls(Object.fromEntries(selectedDistricts.map(d => [d.id, generatePropertyLink(country?.name, city?.name, d.name, region)])));
    }, [availableSources, selectedDistricts, country, city, region]);

    const rentAvailable = RENT_PRICES_ENABLED && features.hasOtodom;
    const useOtodom = rentAvailable && Boolean(scrapers.otodom || scrapers.scraper);

    const getConfig = (): ParserConfig => ({
        useOSM: features.hasOsm && Boolean(scrapers.osm),
        useWAQI: features.hasWaqi && Boolean(scrapers.waqi || scrapers.api),
        useOtodom,
        useGUS: features.hasGus && Boolean(scrapers.gus),
        useRCN: features.hasRcn && Boolean(scrapers.rcn),
        // The server accepts Otodom links only and rejects the whole run because of any other.
        propertyUrls: useOtodom ? propertyUrls : {}
    });

    return {
        visibleSources: availableSources.filter(source => SOURCE_FEATURES[source] && features[SOURCE_FEATURES[source]]
            && (SOURCE_FEATURES[source] !== 'hasOtodom' || rentAvailable)),
        scrapers,
        toggleScraper: (key: string) => setScrapers(prev => ({ ...prev, [key]: !prev[key] })),
        showPropertyUrls: useOtodom && selectedDistricts.length > 0,
        propertyUrls,
        setPropertyUrl: (districtId: string, url: string) => setPropertyUrls(prev => ({ ...prev, [districtId]: url })),
        getConfig
    };
}
