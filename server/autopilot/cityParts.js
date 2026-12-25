import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { inflateRawSync } from 'node:zlib';
import * as turf from '@turf/turf';
import proj4 from 'proj4';

// Official parts of cities with their outlines: the topographic database BDOT10k, one archive per powiat.
const ARCHIVE_URL = (powiat) => `https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/${powiat.slice(0, 2)}/${powiat}_GPKG.zip`;
const LAYER = /OT_ADMS_A\.gpkg$/;
const PL_1992 = '+proj=tmerc +lat_0=0 +lon_0=19 +k=0.9993 +x_0=500000 +y_0=-5300000 +ellps=GRS80 +units=m +no_defs';
const COORD_DIGITS = 1e6;
const DIRECTORY_TAIL = 128 * 1024;
const LOCAL_HEADER = 30;

async function fetchRange(url, range) {
    const response = await fetch(url, { headers: { Range: `bytes=${range}` }, signal: AbortSignal.timeout(60_000) });
    if (response.status !== 206) throw new Error(`геопортал відповів ${response.status}`);
    return { bytes: Buffer.from(await response.arrayBuffer()), size: Number(response.headers.get('content-range')?.split('/')[1]) };
}

/** Finds one file in the directory at the end of a zip archive. */
export function findZipEntry(tail, tailOffset, pattern) {
    const end = tail.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
    if (end === -1) throw new Error('архів без змісту');
    let at = tail.readUInt32LE(end + 16) - tailOffset;
    if (at < 0) throw new Error('зміст архіву завеликий');
    while (at < end && tail.readUInt32LE(at) === 0x02014b50) {
        const [nameLength, extraLength, commentLength] = [28, 30, 32].map(field => tail.readUInt16LE(at + field));
        const name = tail.toString('utf8', at + 46, at + 46 + nameLength);
        if (pattern.test(name)) return { method: tail.readUInt16LE(at + 10), size: tail.readUInt32LE(at + 20), offset: tail.readUInt32LE(at + 42) };
        at += 46 + nameLength + extraLength + commentLength;
    }
    return null;
}

/** The archives weigh 15-100 MB and the layer is a small part of them, so only that part is requested. */
async function downloadLayer(url) {
    const { bytes: tail, size } = await fetchRange(url, `-${DIRECTORY_TAIL}`);
    const entry = findZipEntry(tail, Math.max(0, size - tail.length), LAYER);
    if (!entry) return null;
    const { bytes: header } = await fetchRange(url, `${entry.offset}-${entry.offset + LOCAL_HEADER - 1}`);
    const start = entry.offset + LOCAL_HEADER + header.readUInt16LE(26) + header.readUInt16LE(28);
    const { bytes } = await fetchRange(url, `${start}-${start + entry.size - 1}`);
    return entry.method === 0 ? bytes : inflateRawSync(bytes);
}

/** GeoPackage polygon (header + WKB) in the national projection → GeoJSON geometry. */
export function readGeometry(blob) {
    const envelopes = [0, 32, 48, 48, 64];
    let at = 8 + envelopes[(blob[3] >> 1) & 7];
    const uint = () => { const value = blob.readUInt32LE(at); at += 4; return value; };
    const point = (dimensions) => {
        const [lon, lat] = proj4(PL_1992, 'WGS84', [blob.readDoubleLE(at), blob.readDoubleLE(at + 8)]);
        at += 8 * dimensions;
        return [Math.round(lon * COORD_DIGITS) / COORD_DIGITS, Math.round(lat * COORD_DIGITS) / COORD_DIGITS];
    };
    const polygon = () => {
        if (blob[at++] !== 1) throw new Error('невідомий порядок байтів у межі');
        const type = uint();
        const dimensions = type >= 3000 ? 4 : type >= 1000 ? 3 : 2;
        if (type % 1000 === 6) return Array.from({ length: uint() }, polygon).flat();
        if (type % 1000 !== 3) throw new Error('межа не є полігоном');
        return [Array.from({ length: uint() }, () => Array.from({ length: uint() }, () => point(dimensions)))];
    };
    const polygons = polygon();
    return polygons.length === 1 ? { type: 'Polygon', coordinates: polygons[0] } : { type: 'MultiPolygon', coordinates: polygons };
}

/** Which of the official parts lie inside each district: Otodom and other sources often use these names. */
export function partsInside(districts, parts) {
    const aliases = {};
    for (const part of parts) {
        const point = turf.pointOnFeature(part.geojson);
        const district = districts.find(({ geojson }) => turf.booleanPointInPolygon(point, geojson));
        if (district) (aliases[district.name] ??= []).push(part.name);
    }
    return aliases;
}

/** Parts of the city as [{ name, residents, geojson }]; residents are the figure of the city hall, or null. */
export async function loadCityParts({ powiat, terc }) {
    const layer = await downloadLayer(ARCHIVE_URL(powiat));
    if (!layer) return [];
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kvartal-parts-'));
    const file = path.join(directory, 'layer.gpkg');
    fs.writeFileSync(file, layer);
    const db = new DatabaseSync(file, { readOnly: true });
    try {
        return db.prepare(`SELECT NAZWA name, LICZBAMIESZKANCOW residents, geometria shape FROM OT_ADMS_A
            WHERE RODZAJ = 'część miasta' AND substr(IDENTYFIKATORTERC, 1, 6) = ? ORDER BY NAZWA`).all(terc.slice(0, 6))
            .map(({ name, residents, shape }) => ({ name, residents, geojson: { type: 'Feature', properties: {}, geometry: readGeometry(Buffer.from(shape)) } }));
    } finally {
        db.close();
        fs.rmSync(directory, { recursive: true, force: true });
    }
}
