const VOIVODESHIPS = {
    '02': 'dolnoslaskie', '04': 'kujawsko--pomorskie', '06': 'lubelskie', '08': 'lubuskie', '10': 'lodzkie', '12': 'malopolskie',
    '14': 'mazowieckie', '16': 'opolskie', '18': 'podkarpackie', '20': 'podlaskie', '22': 'pomorskie', '24': 'slaskie',
    '26': 'swietokrzyskie', '28': 'warminsko--mazurskie', '30': 'wielkopolskie', '32': 'zachodniopomorskie',
};
const FIRST_CITY_POWIAT = 61;

/** Otodom writes a space as "-" and a hyphen as "--", without Polish letters. */
export const slug = (name) => name.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/\s*-\s*/g, '--').replace(/[.']/g, '').trim().replace(/\s+/g, '-');

/** Link for a city with powiat rights, or null: other cities need the powiat and gmina names, which are not derived here. */
export function rentLink({ name, powiat }, district) {
    if (Number(powiat.slice(2)) < FIRST_CITY_POWIAT) return null;
    const city = slug(name);
    const path = [VOIVODESHIPS[powiat.slice(0, 2)], city, city, city, ...(district ? [slug(district)] : [])];
    return `https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/${path.join('/')}`;
}
