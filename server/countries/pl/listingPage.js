const MAX_SCROLL_TIME_MS = 30000;

export const randomDelay = (min, max) => new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (max - min + 1)) + min));

export async function autoScroll(page) {
    await page.evaluate(async (maxTime) => {
        await new Promise((resolve) => {
            const startTime = Date.now();
            let totalHeight = 0;
            const distance = 150 + Math.floor(Math.random() * 50);
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= scrollHeight - window.innerHeight || Date.now() - startTime > maxTime) {
                    clearInterval(timer);
                    resolve();
                }
            }, 100 + Math.floor(Math.random() * 100));
        });
    }, MAX_SCROLL_TIME_MS);
}

export async function acceptCookies(page) {
    try {
        await page.waitForSelector('#onetrust-accept-btn-handler', { timeout: 4000 });
        await page.click('#onetrust-accept-btn-handler');
        await randomDelay(1000, 1500);
    } catch (e) { console.error(e); }
}

/** Runs inside the browser page: it must stay self-contained. */
function readListings(rule) {
    const toNumber = (match) => parseFloat(match[1].replace(/\s/g, '').replace(',', '.'));
    const inRange = (value, min, max) => value >= min && value <= max;
    const prices = [];
    const sqm = [];
    const priceRegex = new RegExp(rule.price_regex);
    const sqmRegex = rule.sqm_regex ? new RegExp(rule.sqm_regex) : null;

    document.querySelectorAll(rule.item_selector).forEach(article => {
        const text = article.innerText.replace(/\u00A0/g, ' ').replace(/\n/g, ' ').toLowerCase();
        const priceMatch = text.match(priceRegex);
        if (!priceMatch) return;
        const price = toNumber(priceMatch);
        if (!inRange(price, rule.min_price, rule.max_price)) return;

        if (rule.type === 'sale') {
            const sqmMatch = sqmRegex ? text.match(sqmRegex) : null;
            if (!sqmMatch) return;
            const sqmPrice = toNumber(sqmMatch);
            if (!inRange(sqmPrice, rule.min_sqm, rule.max_sqm)) return;
            sqm.push(sqmPrice);
        }
        prices.push(price);
    });
    return { prices, sqm };
}

export const extractListings = (page, rule) => page.evaluate(readListings, rule);
