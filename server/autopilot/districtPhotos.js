import { boxOf, inRing } from '../services/walking/geometry.js';

const HEADERS = { 'User-Agent': 'district-photos/1.0 (automated search for photos of city districts, a few requests a minute)' };
const PAUSE_MS = 1500;
const ATTEMPTS = 5;
const LONGEST_WAIT_S = 120;
const TITLES_PER_REQUEST = 50;
// Wikimedia gives quickly only the copies of these widths, and the originals very slowly.
const WIDTHS = [1280, 960];
/** For the copy that cards show; get-district-photo looks for it in small/. */
const SMALL_WIDTH = 500;
const MAX_BYTES = 3_000_000;
const MAX_AUTHOR = 80;
/** Maps, coats of arms and signs stand first in many articles. */
const NOT_A_VIEW = /herb|flag|logo|mapa|map[_ .]|lokaliz|location|plan[_ ]|podzia|granic|coa[_ .]|tablic|nagrob|cmentarz|collage|kolaż/i;
const FREE_LICENSE = /^(CC0|CC BY(-SA)?( |$)|Public domain)/i;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/** One polite request: waits as long as the service asks, and gives up only after several refusals. */
async function request(url, options = {}) {
    for (let attempt = 1; ; attempt++) {
        const response = await fetch(url, { ...options, headers: { ...HEADERS, ...options.headers }, signal: AbortSignal.timeout(60_000) }).catch(error => {
            if (attempt === ATTEMPTS) throw error;
            return null;
        });
        if (response?.ok) return response;
        const wait = Number(response?.headers.get('retry-after')) || 10 * attempt;
        if (attempt === ATTEMPTS || wait > LONGEST_WAIT_S || (response && response.status < 429)) throw new Error(`фото: ${new URL(url).hostname} відповів ${response?.status ?? 'помилкою'}`);
        await sleep(wait * 1000);
    }
}

async function mediaWiki(host, query) {
    const response = await request(`https://${host}/w/api.php`, { method: 'POST', body: new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', ...query }) });
    await sleep(PAUSE_MS);
    return (await response.json()).query ?? {};
}

const chunks = (items) => Array.from({ length: Math.ceil(items.length / TITLES_PER_REQUEST) }, (_, index) => items.slice(index * TITLES_PER_REQUEST, (index + 1) * TITLES_PER_REQUEST));

export const plainName = (name) => name.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '').replace(/\(.*?\)/g, '')
    .replace(/^(osiedle|os|dzielnica) /, '').replace(/^[ivx]+ /, '').replace(/[^a-z0-9]+/g, ' ').trim();

const polygonsOf = ({ geometry = null, ...own }) => {
    const { type, coordinates } = geometry ?? own;
    return type === 'Polygon' ? [coordinates] : coordinates;
};

/** Articles of the Polish Wikipedia that stand inside the box of the city. */
async function articlesIn([west, south, east, north]) {
    const query = `SELECT ?title ?coord ?image WHERE {
        SERVICE wikibase:box { ?item wdt:P625 ?coord. bd:serviceParam wikibase:cornerSouthWest "Point(${west} ${south})"^^geo:wktLiteral; wikibase:cornerNorthEast "Point(${east} ${north})"^^geo:wktLiteral. }
        ?article schema:about ?item; schema:isPartOf <https://pl.wikipedia.org/>; schema:name ?title. OPTIONAL { ?item wdt:P18 ?image } }`;
    const response = await request(`https://query.wikidata.org/sparql?${new URLSearchParams({ format: 'json', query })}`, { headers: { Accept: 'application/sparql-results+json' } });
    return (await response.json()).results.bindings.map(({ title, coord, image }) => ({
        title: title.value, point: coord.value.match(/-?[\d.]+/g).map(Number), image: image && decodeURIComponent(image.value.split('/').pop()),
    }));
}

/** The article about the district itself: the same name, or one of the names of a joined district, inside its borders. */
export function matchArticles({ name, geojson }, articles) {
    const names = [plainName(name), ...name.split(/\s*[-–,]\s*/).map(plainName)].filter(part => part.length > 2);
    const polygons = polygonsOf(geojson);
    return articles.map(article => ({ ...article, rank: names.indexOf(plainName(article.title)) }))
        .filter(({ rank, point }) => rank >= 0 && polygons.some(([outer]) => inRing(point, outer)))
        .sort((a, b) => a.rank - b.rank);
}

const textOf = (html = '') => html.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();

/** What the site has to show with the photo, or null when it may not or should not be used. */
export function photoOf(page) {
    const info = page.imageinfo?.[0];
    if (!info || info.mime !== 'image/jpeg' || info.width < info.height * 1.1) return null;
    const width = WIDTHS.find(size => size < info.width);
    const { LicenseShortName, LicenseUrl, Artist } = info.extmetadata ?? {};
    const license = textOf(LicenseShortName?.value);
    const author = textOf(Artist?.value).replace(/^No machine-readable author provided\. (.+?) assumed.*$/, '$1').replace(/^(?:The )?original uploader was (.+?) at .+$/i, '$1');
    if (!width || !FREE_LICENSE.test(license) || !author || author.length > MAX_AUTHOR || /unknown|nieznan/i.test(author)) return null;
    return { width, author, license, license_url: textOf(LicenseUrl?.value) || null, source_url: info.descriptionurl, title: page.title.replace(/^File:/, ''), thumb: info.thumburl };
}

/** Photos for the districts of a city: district id → the candidates, best first. */
async function searchPhotos(districts) {
    const articles = await articlesIn(boxOf(districts.flatMap(({ geojson }) => polygonsOf(geojson).flatMap(([outer]) => outer))));
    const matched = districts.map(district => ({ id: district.id, articles: matchArticles(district, articles) }));

    const leadImages = new Map();
    for (const titles of chunks([...new Set(matched.flatMap(item => item.articles.map(({ title }) => title)))])) {
        const { pages = [] } = await mediaWiki('pl.wikipedia.org', { prop: 'pageimages', piprop: 'name', pilicense: 'free', pilimit: String(TITLES_PER_REQUEST), titles: titles.join('|') });
        for (const { title, pageimage } of pages) if (pageimage) leadImages.set(title, pageimage.replaceAll('_', ' '));
    }
    const filesOf = (item) => [...new Set(item.articles.flatMap(({ title, image }) => [leadImages.get(title), image]))].filter(file => file && !NOT_A_VIEW.test(file));

    const photos = new Map();
    for (const files of chunks([...new Set(matched.flatMap(filesOf))])) {
        const { pages = [], normalized = [] } = await mediaWiki('commons.wikimedia.org', {
            prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist', iiurlwidth: String(WIDTHS.at(-1)), titles: files.map(file => `File:${file}`).join('|'),
        });
        const asked = new Map(normalized.map(({ from, to }) => [to, from]));
        for (const page of pages) photos.set((asked.get(page.title) ?? page.title).replace(/^File:/, ''), photoOf(page));
    }
    return new Map(matched.map(item => [item.id, filesOf(item).map(file => photos.get(file)).filter(Boolean)]));
}

async function download({ thumb, width }) {
    const response = await request(thumb.replace(`/${WIDTHS.at(-1)}px-`, `/${width}px-`));
    const file = Buffer.from(await response.arrayBuffer());
    await sleep(PAUSE_MS);
    if (file[0] !== 0xFF || file[1] !== 0xD8 || file.length > MAX_BYTES) throw new Error('фото: отримано не зображення');
    return file;
}

/** Finds photos for the districts without one and puts them where only admins see them. Returns the rows for save_photo_candidates. */
export async function collectPhotos({ db, cityId }, log) {
    const { data, error } = await db.from('districts').select('id,name,district_geo_data(geojson),district_photos(id)').eq('city_id', cityId).order('name');
    if (error) throw error;
    const districts = data.filter(({ district_photos: photos }) => [photos].flat().filter(Boolean).length === 0)
        .flatMap(({ id, name, district_geo_data: geo }) => [geo].flat()[0]?.geojson ? [{ id, name, geojson: [geo].flat()[0].geojson }] : []);
    if (districts.length === 0) return [];
    const found = await searchPhotos(districts);
    const used = new Set();
    const rows = [];
    let failures = 0;
    for (const { id, name } of districts) {
        const photo = found.get(id).find(({ source_url: source }) => !used.has(source));
        if (!photo) continue;
        used.add(photo.source_url);
        try {
            const path = `${id}-${Date.now()}.jpg`;
            const { error: failure } = await db.storage.from('district-photos').upload(path, await download(photo), { contentType: 'image/jpeg', cacheControl: '31536000' });
            if (failure) throw failure;
            // Without the copy cards show the photo itself, so a failure here stops nothing.
            await download({ ...photo, width: SMALL_WIDTH })
                .then(file => db.storage.from('district-photos').upload(`small/${path}`, file, { contentType: 'image/jpeg', cacheControl: '31536000' }))
                .then(({ error: problem }) => { if (problem) throw problem; })
                .catch(problem => log(`${name}, мала копія: ${problem.message}`));
            const { author, license, license_url, source_url, title } = photo;
            rows.push({ district_id: id, path, title, author, license, license_url, source_url });
        } catch (problem) {
            failures++;
            log(`${name}: ${problem.message}`);
        }
    }
    // The whole city is tried again the next night.
    if (failures > 0 && rows.length === 0) throw new Error('жодне фото не завантажилось');
    return rows;
}
