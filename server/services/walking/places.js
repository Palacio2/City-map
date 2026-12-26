const name = (tags) => (tags.name ?? '').toLowerCase();
const isOpen = (tags) => !/^(private|no)$/.test(tags.access ?? '');
const oneOf = (key, ...values) => ({ tags }) => values.includes(tags[key]);

const PRIMARY = /podstawowa/;
const SCHOOL_GROUP = /zespół szk/;
const NOT_PRIMARY_GROUP = /technicz|zawod|ponadpodst|medycz|gastron|budowl|mechan|elektr|chemicz|samochod|drzewn|ogóln|spożyw|handl/;
const OTHER_SCHOOL = /dla dorosłych|specjaln|muzycz|dawna|chorej|plastycz|rolnicz/;

const isPrimarySchool = ({ tags }) => tags.amenity === 'school' && !OTHER_SCHOOL.test(name(tags))
    && (PRIMARY.test(name(tags)) || (SCHOOL_GROUP.test(name(tags)) && !NOT_PRIMARY_GROUP.test(name(tags))) || /1/.test(tags['isced:level'] ?? ''));

/** What a resident needs nearby, and how far they agree to walk (75 metres a minute). */
export const PLACES = {
    school: { limit: 1125, matches: isPrimarySchool },
    kindergarten: { limit: 750, matches: ({ tags }) => tags.amenity === 'kindergarten' && !(/żłob|klub malucha/.test(name(tags)) && !/przedszk/.test(name(tags))) },
    playground: { limit: 400, matches: ({ tags }) => tags.leisure === 'playground' && isOpen(tags) },
    pharmacy: { limit: 750, matches: oneOf('amenity', 'pharmacy') },
    doctor: { limit: 1125, matches: oneOf('amenity', 'clinic', 'doctors', 'hospital') },
    food: { limit: 400, matches: oneOf('shop', 'supermarket', 'convenience') },
    supermarket: { limit: 750, matches: oneOf('shop', 'supermarket') },
    locker: { limit: 400, matches: oneOf('amenity', 'parcel_locker') },
    post: { limit: 1125, matches: oneOf('amenity', 'post_office', 'bank', 'atm') },
    cafe: { limit: 750, matches: oneOf('amenity', 'cafe', 'restaurant') },
    culture: { limit: 1125, matches: ({ tags }) => /^(library|cinema|theatre|community_centre|arts_centre)$/.test(tags.amenity ?? '') || /^(museum|gallery)$/.test(tags.tourism ?? '') },
    gym: { limit: 1125, matches: ({ tags, area }) => (/^(fitness_centre|sports_centre|sports_hall)$/.test(tags.leisure ?? '') && isOpen(tags)) || (tags.leisure === 'swimming_pool' && tags.access !== 'private' && area > 200) },
    pitch: { limit: 600, matches: ({ tags }) => /^(pitch|fitness_station|track)$/.test(tags.leisure ?? '') && isOpen(tags) && tags.sport !== 'table_tennis' },
};

const MIN_GREEN_AREA = 10_000;
export const GREEN_LIMIT = 600;
export const isGreen = ({ tags, rings, area }) => Boolean(rings) && area >= MIN_GREEN_AREA && isOpen(tags)
    && (/^(park|nature_reserve)$/.test(tags.leisure ?? '') || tags.landuse === 'forest' || tags.natural === 'wood');

export const isStop = ({ tags, isNode }) => Boolean(isNode) && (tags.highway === 'bus_stop' || tags.railway === 'tram_stop');
