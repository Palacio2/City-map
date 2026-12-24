import { osmAdapter } from './osmAdapter.js';
import { gusAdapter } from './gusAdapter.js';
import { rcnAdapter } from './rcnAdapter.js';
import { waqiAdapter } from './waqiAdapter.js';
import { scraperAdapter } from './scraperAdapter.js';

const adapters = {
    osm: osmAdapter,
    osm_pbf: osmAdapter,
    gus: gusAdapter,
    rcn: rcnAdapter,
    api: waqiAdapter,
    scraper: scraperAdapter,
    otodom: scraperAdapter
};

export const getSourceAdapter = (type) => adapters[type] || null;