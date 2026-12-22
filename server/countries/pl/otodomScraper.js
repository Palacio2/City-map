import { supabase } from '../../utils/supabase.js';
import { assertPropertyUrl } from '../../services/outboundPolicy.js';
import { protectScraperPage } from '../../services/scraperPagePolicy.js';
import { acceptCookies, autoScroll, extractListings, randomDelay } from './listingPage.js';
import { typicalPrice } from './priceStats.js';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

/** Unknown prices are null, so a missing listing never replaces a stored price with zero. */
export const NO_PRICES = Object.freeze({ avgPrice: null, avgSqm: null });

async function loadActiveRule(countryCode, platform, type) {
    const { data, error } = await supabase
        .from('scraper_rules')
        .select('*')
        .eq('country_code', countryCode)
        .eq('platform', platform)
        .eq('type', type)
        .eq('is_active', true)
        .single();
    if (error || !data) {
        console.error(`[Scraper] ❌ Не знайдено активного правила в базі для ${platform} (${type})`);
        return null;
    }
    return data;
}

function pageUrl(baseUrl, pageNumber, platform) {
    let url = baseUrl.includes('?') ? `${baseUrl}&page=${pageNumber}` : `${baseUrl}?page=${pageNumber}`;
    if (platform === 'otodom' && !url.includes('ownerTypeSingleFamily')) url += '&limit=72';
    return url;
}

/** Throws on navigation/browser failures so that the caller can retry. */
export async function scrapePage(browser, url, type = 'sale', maxPages = 2, countryCode = 'PL', platform = 'otodom') {
    const baseUrl = assertPropertyUrl(url);
    const rule = await loadActiveRule(countryCode, platform, type);
    if (!rule) return NO_PRICES;

    const prices = [];
    const sqmPrices = [];
    let page;
    let removePolicy;
    try {
        page = await browser.newPage();
        removePolicy = await protectScraperPage(page);
        await page.setUserAgent(USER_AGENT);
        await page.setViewport({ width: 1920, height: 1080 });

        for (let i = 1; i <= maxPages; i++) {
            await page.goto(pageUrl(baseUrl, i, platform), { waitUntil: 'domcontentloaded', timeout: 60000 });
            // Wait for redirects and React component loading
            await randomDelay(3000, 4000);
            await page.waitForSelector(rule.item_selector, { timeout: 10000 }).catch(() => { /* The page may be empty. */ });
            if (i === 1 && platform === 'otodom') await acceptCookies(page);
            await autoScroll(page);

            const listings = await extractListings(page, rule);
            if (listings.prices.length === 0) break;
            prices.push(...listings.prices);
            sqmPrices.push(...listings.sqm);
            await randomDelay(1000, 3000);
        }
        return { avgPrice: typicalPrice(prices), avgSqm: type === 'sale' ? typicalPrice(sqmPrices) : null };
    } finally {
        try { await removePolicy?.(); } finally { if (page) await page.close(); }
    }
}
