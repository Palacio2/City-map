import { readFileSync } from 'node:fs';

// Counties by TERYT code, spelled as in the addresses of Otodom.
const POWIATS = JSON.parse(readFileSync(new URL('./powiatSlugs.json', import.meta.url), 'utf8'));
const VOIVODESHIPS = {
    '02': 'dolnoslaskie', '04': 'kujawsko--pomorskie', '06': 'lubelskie', '08': 'lubuskie', '10': 'lodzkie', '12': 'malopolskie',
    '14': 'mazowieckie', '16': 'opolskie', '18': 'podkarpackie', '20': 'podlaskie', '22': 'pomorskie', '24': 'slaskie',
    '26': 'swietokrzyskie', '28': 'warminsko--mazurskie', '30': 'wielkopolskie', '32': 'zachodniopomorskie',
};
const FIRST_CITY_POWIAT = 61;

/** Otodom writes a space as "-" and a hyphen as "--", without Polish letters. */
export const slug = (name) => name.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/\s*-\s*/g, '--').replace(/[.']/g, '').trim().replace(/\s+/g, '-');

/**
 * Rent search of a city or its district; null when the county is unknown.
 * Where the gmina around the city has the same name, Otodom calls the city's own one "gmina miejska - Ełk".
 */
export function rentLink({ name, powiat, hasRuralNamesake }, district) {
    const city = slug(name);
    const county = Number(powiat.slice(2)) < FIRST_CITY_POWIAT ? POWIATS[powiat] : city;
    if (!county) return null;
    const path = [VOIVODESHIPS[powiat.slice(0, 2)], county, hasRuralNamesake ? `gmina-miejska--${city}` : city, city, ...(district ? [slug(district)] : [])];
    return `https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/${path.join('/')}`;
}
