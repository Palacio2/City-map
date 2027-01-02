import * as turf from '@turf/turf';
import proj4 from 'proj4';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { askGeoportal } from '../services/geoportal.js';

const PL_1992 = '+proj=tmerc +lat_0=0 +lon_0=19 +k=0.9993 +x_0=500000 +y_0=-5300000 +ellps=GRS80 +units=m +no_defs';
const COORD_DIGITS = 1e6;

const capitalized = (text) => text.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());

const FULL_WORDS = [[/\bkol\.\s*wsch\./i, 'Kolonia Wschodnia'], [/\bkol\.\s*zach\./i, 'Kolonia Zachodnia'], [/\bkol\./i, 'Kolonia']];

// "Dwudziesty Czwarty" is the number 24 in words (Zduńska Wola) and says nothing to a resident.
const ORDINAL = '(?:pierwsz|drug|trzec|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|jedenast|dwunast|trzynast|czternast|piętnast|szesnast|siedemnast|osiemnast|dziewiętnast|dwudziest|trzydziest|czterdziest|pięćdziesiąt)[yi]';
const NUMBER_IN_WORDS = new RegExp(`^${ORDINAL}(?:\\s+${ORDINAL})?$`, 'iu');

/**
 * Units are often numbered pieces of one area: "138 Majków", "026A Tyniec" and "CIEPLICE - II" become "Majków", "Tyniec" and "Cieplice".
 * A number inside a name stays: "81 Os.25-Lecia" is "25-Lecia".
 * Null when nothing but a number or the name of the city is left.
 */
export function areaName(unitName, cityName) {
    const name = FULL_WORDS.reduce((text, [short, full]) => text.replace(short, full), unitName)
        .replace(/^(?:obr[ęe]b|obr\.?)\s*/i, '')
        .replace(/\bos\.\s*/i, '')
        .replace(new RegExp(`^${cityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[\\s\\d-]|$)`, 'i'), '')
        .replace(/\b(?:nr|km|obr)\b\.?/gi, ' ')
        .replace(/[-–\s]+[IVX]+\s*$/, '')
        .replace(/\b\d+[A-Z]?\b(?!-lecia)/gi, ' ')
        .replace(/^[\s.,–-]+|[\s.,–-]+$/g, '').replace(/\s+/g, ' ');
    return /\p{L}{3}/u.test(name) && !NUMBER_IN_WORDS.test(name) ? capitalized(name) : null;
}

const ringsOf = (xml) => [...xml.matchAll(/<gml:posList[^>]*>([^<]*)</g)].map(([, list]) => {
    const numbers = list.trim().split(/\s+/).map(Number);
    const ring = [];
    // The register writes northing before easting.
    for (let i = 0; i + 1 < numbers.length; i += 2) {
        ring.push(proj4(PL_1992, 'WGS84', [numbers[i + 1], numbers[i]]).map(value => Math.round(value * COORD_DIGITS) / COORD_DIGITS));
    }
    return ring;
});

export function readUnits(xml) {
    return xml.split('<wfs:member>').slice(1).flatMap(member => {
        const polygons = member.split(/<gml:Polygon[ >]/).slice(1).map(ringsOf).filter(rings => rings[0]?.length >= 4);
        const name = member.match(/<ms:JPT_NAZWA_>([^<]*)/)?.[1].trim();
        return name && polygons.length > 0 ? [{ name, geojson: turf.multiPolygon(polygons) }] : [];
    });
}

/** Named areas of the land register (PRG), numbered pieces with the same name joined; covers every city of Poland. */
export async function loadCadastralAreas({ terc, name }) {
    const data = await askGeoportal(PARSER_CONFIG.API.PRG_UNITS_URL(`${terc.slice(0, 6)}_${terc.slice(6)}`));
    const areas = new Map();
    for (const unit of readUnits(data)) {
        const area = areaName(unit.name, name);
        if (area) areas.set(area, [...(areas.get(area) ?? []), unit.geojson]);
    }
    return [...areas].map(([area, pieces]) => ({
        name: area,
        geojson: pieces.length === 1 ? pieces[0] : turf.union(turf.featureCollection(pieces)),
    }));
}
