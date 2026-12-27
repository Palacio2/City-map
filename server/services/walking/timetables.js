import fs from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createInflateRaw } from 'node:zlib';

const collected = (name) => [`https://mkuran.pl/gtfs/${name}.zip`];
const fromPixelOntime = (name) => [`https://files.girlc.at/gtfs/${name}.zip`];
const fromZbiorkom = (name, agency = 'default') => ({ urls: [`https://api.zbiorkom.live/api6-open/${name}/gtfs/${agency}`], source: 'zbiorkom.live' });
// Open timetables: the files of the cities and carriers themselves, and where these have no lasting address, those collected
// by Mikołaj Kuranowski (CC0; Kielce under the terms of the city) and files.girlc.at (CC0). The licence of zbiorkom.live wants a link
// next to the data (`source`), no ads or paywall there, and a permission before the site earns money: https://api.zbiorkom.live/api6-open/license.
const FEEDS = {
    bydgoszcz: { cities: ['Bydgoszcz'], urls: collected('bydgoszcz') },
    elblag: { cities: ['Elbląg'], urls: collected('elblag') },
    gorzow: { cities: ['Gorzów Wielkopolski'], urls: collected('gorzow_wlkp') },
    kielce: { cities: ['Kielce'], urls: collected('kielce') },
    lublin: { cities: ['Lublin'], urls: collected('lublin') },
    radom: { cities: ['Radom'], urls: collected('radom') },
    rzeszow: { cities: ['Rzeszów'], urls: collected('rzeszow') },
    torun: { cities: ['Toruń'], urls: collected('torun') },
    warszawa: { cities: ['Warszawa'], urls: collected('warsaw') },
    gzm: {
        cities: ['Katowice', 'Sosnowiec', 'Gliwice', 'Zabrze', 'Bytom', 'Ruda Śląska', 'Tychy', 'Dąbrowa Górnicza', 'Chorzów', 'Mysłowice', 'Siemianowice Śląskie', 'Piekary Śląskie', 'Świętochłowice'],
        urls: collected('gzm'),
    },
    krakow: { cities: ['Kraków'], urls: ['A', 'T', 'M'].map(part => `https://gtfs.ztp.krakow.pl/GTFS_KRK_${part}.zip`) },
    szczecin: { cities: ['Szczecin'], urls: ['https://www.zditm.szczecin.pl/storage/gtfs/gtfs.zip'] },
    bialystok: { cities: ['Białystok'], urls: ['https://komunikacja.bialystok.pl/cms/File/download/gtfs/google_transit.zip'] },
    poznan: { cities: ['Poznań'], urls: ['https://www.ztm.poznan.pl/pl/dla-deweloperow/getGTFSFile'] },
    gdynia: { cities: ['Gdynia'], urls: ['https://api.zdiz.gdynia.pl/pt/gdynia-gtfs.zip'] },
    gdansk: { cities: ['Gdańsk'], urls: ['https://ckan.multimediagdansk.pl/dataset/c24aa637-3619-4dc2-a171-a23eec8f2172/resource/30e783e4-2bec-4a7d-bb22-ee3e3b26ca96/download/gtfsgoogle.zip'] },
    wroclaw: { cities: ['Wrocław'], urls: ['https://open-data.cui.wroclaw.pl/hdb/download/175/'] },
    olsztyn: { cities: ['Olsztyn'], urls: ['https://gtfs.olsztyn.eu/GTFS.zip'] },
    zielona_gora: { cities: ['Zielona Góra'], urls: ['https://www.mzk.zgora.pl/dla-deweloperow'] },
    opole: { cities: ['Opole'], urls: fromPixelOntime('opole') },
    bielsko: { cities: ['Bielsko-Biała'], urls: fromPixelOntime('bielsko_biala') },
    lodz: { cities: ['Łódź'], urls: ['https://otwarte.miasto.lodz.pl/wp-content/uploads/2025/06/GTFS.zip'] },
    legnica: { cities: ['Legnica'], urls: ['https://gtfs.legnica.eu/static/GTFS.zip'] },
    siedlce: { cities: ['Siedlce'], urls: ['https://ftp.mpk.siedlce.pl/GTFS-ST/GTFS.zip'] },
    wloclawek: { cities: ['Włocławek'], urls: ['http://mzdiz.pl/gtfs/ITSWloclawek.zip'] },
    koszalin: { cities: ['Koszalin'], urls: fromPixelOntime('koszalin') },
    czestochowa: { cities: ['Częstochowa'], ...fromZbiorkom('czestochowa') },
    rybnik: { cities: ['Rybnik'], ...fromZbiorkom('rybnik') },
    jastrzebie: { cities: ['Jastrzębie-Zdrój'], ...fromZbiorkom('rybnik', 'JASTRZEBIE') },
    jelenia_gora: { cities: ['Jelenia Góra'], ...fromZbiorkom('jeleniaGora') },
    kalisz: { cities: ['Kalisz'], ...fromZbiorkom('kalisz') },
    plock: { cities: ['Płock'], ...fromZbiorkom('plock') },
    slupsk: { cities: ['Słupsk'], ...fromZbiorkom('slupsk') },
    tarnow: { cities: ['Tarnów'], ...fromZbiorkom('tarnow') },
    walbrzych: { cities: ['Wałbrzych'], ...fromZbiorkom('walbrzych') },
};
const MAX_AGE_MS = 7 * 86_400_000;
const DAY = { from: 7, to: 19 };
// Some files hold only a few days, and at Christmas all of them are holidays: the past weeks still show an ordinary day.
const PAST_MS = 14 * 86_400_000;

const feedOf = (city) => Object.keys(FEEDS).find(feed => FEEDS[feed].cities.includes(city)) ?? null;

const download = async (name, url) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok) throw new Error(`розклад ${name}: сервер відповів ${response.status}`);
    return response;
};

/** The address of the timetable on a page where it changes with every edition. */
export function timetableLink(html, page) {
    const link = html.match(/href="([^"]+\.zip)"(?:(?!href=)[^])*?GTFS/)?.[1];
    if (!link) throw new Error(`на сторінці ${page} немає розкладу`);
    return new URL(link, page).href;
}

async function feedFile(dataDirectory, name, url) {
    const file = path.join(dataDirectory, `gtfs-${name}.zip`);
    const age = await fs.stat(file).then(({ mtimeMs }) => Date.now() - mtimeMs, () => Infinity);
    if (age < MAX_AGE_MS) return file;
    let response = await download(name, url);
    if (response.headers.get('content-type')?.startsWith('text/html')) response = await download(name, timetableLink(await response.text(), url));
    await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
    return file;
}

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;

/** Files of a zip archive: name → function that opens a stream of its text. */
function zipEntries(zip) {
    let end = zip.length - 22;
    while (end >= 0 && zip.readUInt32LE(end) !== END_OF_DIRECTORY) end--;
    if (end < 0) throw new Error('файл розкладу пошкоджено');
    const entries = new Map();
    let at = zip.readUInt32LE(end + 16);
    for (let i = zip.readUInt16LE(end + 10); i > 0 && zip.readUInt32LE(at) === DIRECTORY_ENTRY; i--) {
        const [size, nameLength, extraLength, commentLength] = [zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32)];
        const [method, local] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 42)];
        const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
        const open = () => {
            const packed = Readable.from([zip.subarray(start, start + size)]);
            return method === 0 ? packed : packed.pipe(createInflateRaw());
        };
        entries.set(zip.toString('utf8', at + 46, at + 46 + nameLength), open);
        at += 46 + nameLength + extraLength + commentLength;
    }
    return entries;
}

/** One line of CSV; quotes appear only around names. */
export function csvCells(line) {
    if (!line.includes('"')) return line.split(',');
    return [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain);
}

/** Calls `visit` with a reader of every row: get('stop_id'). */
async function eachRow(open, visit) {
    let columns = null;
    for await (const line of createInterface({ input: open(), crlfDelay: Infinity })) {
        if (!line) continue;
        const cells = csvCells(line);
        if (!columns) { columns = new Map(cells.map((name, index) => [name.replace(/^\uFEFF/, '').trim(), index])); continue; }
        visit(column => cells[columns.get(column)] ?? '');
    }
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const toDate = (text) => new Date(Date.UTC(Number(text.slice(0, 4)), Number(text.slice(4, 6)) - 1, Number(text.slice(6, 8))));
const toText = (date) => date.toISOString().slice(0, 10).replaceAll('-', '');

/** Services of every date of the feed, from two weeks ago to two months ahead. */
async function servicesByDate(files) {
    const dates = new Map();
    const at = (date) => dates.get(date) ?? dates.set(date, new Set()).get(date);
    if (files.has('calendar.txt')) await eachRow(files.get('calendar.txt'), get => {
        const last = toDate(get('end_date'));
        const day = toDate(get('start_date'));
        const horizon = new Date(Math.max(day, Date.now()) + 60 * 86_400_000);
        if (day < Date.now() - PAST_MS) day.setTime(Date.now() - PAST_MS);
        for (; day <= last && day <= horizon; day.setUTCDate(day.getUTCDate() + 1)) {
            if (get(WEEKDAYS[day.getUTCDay()]) === '1') at(toText(day)).add(get('service_id'));
        }
    });
    if (files.has('calendar_dates.txt')) await eachRow(files.get('calendar_dates.txt'), get => {
        if (get('exception_type') === '1') at(get('date')).add(get('service_id'));
        else dates.get(get('date'))?.delete(get('service_id'));
    });
    return dates;
}

/** The ordinary day: the busiest one, because holidays and school breaks only take trips away. */
function busiest(dates, tripsOf, isWanted) {
    const total = (services) => [...services].reduce((sum, service) => sum + (tripsOf.get(service) ?? 0), 0);
    return [...dates].filter(([date]) => isWanted(toDate(date).getUTCDay())).sort((a, b) => total(b[1]) - total(a[1]) || a[0].localeCompare(b[0]))[0]?.[1] ?? new Set();
}

/** Stops as { coord, weekday, saturday } with the numbers of daytime trips, and the line of every trip. */
export async function readTimetable(zip) {
    const files = zipEntries(zip);
    const trips = [];
    const tripsOf = new Map();
    const lines = new Map();
    await eachRow(files.get('routes.txt'), get => lines.set(get('route_id'), get('route_short_name') || get('route_id')));
    await eachRow(files.get('trips.txt'), get => {
        trips.push([get('trip_id'), get('service_id'), get('route_id')]);
        tripsOf.set(get('service_id'), (tripsOf.get(get('service_id')) ?? 0) + 1);
    });
    const dates = await servicesByDate(files);
    const weekday = busiest(dates, tripsOf, day => day >= 1 && day <= 5);
    const saturday = busiest(dates, tripsOf, day => day === 6);
    const active = new Map();
    const lineOf = [];
    for (const [id, service, route] of trips) {
        if (!weekday.has(service) && !saturday.has(service)) continue;
        active.set(id, { number: lineOf.length, onWeekday: weekday.has(service), onSaturday: saturday.has(service) });
        lineOf.push(lines.get(route));
    }
    const stops = new Map();
    await eachRow(files.get('stops.txt'), get => {
        const coord = [Number(get('stop_lon')), Number(get('stop_lat'))];
        if (coord[0] && coord[1]) stops.set(get('stop_id'), { coord, weekday: [], saturday: [] });
    });
    await eachRow(files.get('stop_times.txt'), get => {
        const trip = active.get(get('trip_id'));
        const stop = trip && stops.get(get('stop_id'));
        const hour = Number((get('departure_time') || get('arrival_time')).split(':')[0]);
        if (!stop || !(hour >= DAY.from && hour < DAY.to)) return;
        if (trip.onWeekday) stop.weekday.push(trip.number);
        if (trip.onSaturday) stop.saturday.push(trip.number);
    });
    return { stops: [...stops.values()].filter(stop => stop.weekday.length > 0), lineOf, hours: DAY.to - DAY.from };
}

/** Buses and trams of one city may come in separate files. */
export function mergeTimetables(timetables) {
    const lineOf = [];
    const stops = [];
    for (const timetable of timetables) {
        const shift = lineOf.length;
        for (const line of timetable.lineOf) lineOf.push(line);
        for (const { coord, weekday, saturday } of timetable.stops) stops.push({ coord, weekday: weekday.map(trip => trip + shift), saturday: saturday.map(trip => trip + shift) });
    }
    return { stops, lineOf, hours: DAY.to - DAY.from };
}

/** Timetable of the city, or null when we know no lasting address of it. */
export async function loadTimetable(dataDirectory, city) {
    const feed = feedOf(city);
    if (!feed) return null;
    const timetables = [];
    for (const [index, url] of FEEDS[feed].urls.entries()) timetables.push(await readTimetable(await fs.readFile(await feedFile(dataDirectory, index ? `${feed}-${index}` : feed, url))));
    const merged = mergeTimetables(timetables);
    // An outdated file has no trips at all, and that says nothing about the city.
    if (merged.stops.length === 0) throw new Error(`розклад ${feed} порожній`);
    return { ...merged, source: FEEDS[feed].source };
}
