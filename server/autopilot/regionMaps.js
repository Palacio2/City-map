import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const REGIONS = {
    '02': 'dolnoslaskie', '04': 'kujawsko-pomorskie', '06': 'lubelskie', '08': 'lubuskie', '10': 'lodzkie', '12': 'malopolskie',
    '14': 'mazowieckie', '16': 'opolskie', '18': 'podkarpackie', '20': 'podlaskie', '22': 'pomorskie', '24': 'slaskie',
    '26': 'swietokrzyskie', '28': 'warminsko-mazurskie', '30': 'wielkopolskie', '32': 'zachodniopomorskie',
};
const MAX_AGE_DAYS = 60;
const DAY_MS = 86_400_000;

/** Map file of the voivodeship, downloaded from Geofabrik when it is missing or older than two months. */
export async function ensureRegionMap(dataDirectory, powiat, log) {
    const region = REGIONS[powiat.slice(0, 2)];
    const fileName = `${region}-latest.osm.pbf`;
    const target = path.join(dataDirectory, fileName);
    const age = fs.existsSync(target) ? Date.now() - fs.statSync(target).mtimeMs : Infinity;
    if (age < MAX_AGE_DAYS * DAY_MS) return fileName;

    log(`Завантажую карту ${region} з Geofabrik`);
    const partial = `${target}.part`;
    try {
        const response = await fetch(`https://download.geofabrik.de/europe/poland/${fileName}`, { signal: AbortSignal.timeout(30 * 60_000) });
        if (!response.ok) throw new Error(`Geofabrik відповів ${response.status}`);
        await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(partial));
        // A cut-off file would look like an empty city.
        const expected = Number(response.headers.get('content-length'));
        if (expected && fs.statSync(partial).size !== expected) throw new Error('карта завантажилась не повністю');
        fs.renameSync(partial, target);
    } catch (error) {
        fs.rmSync(partial, { force: true });
        if (age === Infinity) throw error;
        log(`Карту не оновлено, беру попередню: ${error.message}`);
    }
    return fileName;
}
