import type { NormalizedPoiPoint } from '../types/geo.types';

export const normalizePoiData = (rawPoi: unknown): NormalizedPoiPoint[] => {
    let poi = rawPoi;
    while (typeof poi === 'string') {
        try { poi = JSON.parse(poi); } catch { break; }
    }
    if (!poi) return [];
    
    let flatPois: unknown[] = [];
    if (Array.isArray(poi)) {
        if (poi.length > 0 && poi[0] && typeof poi[0] === 'object' && (poi[0] as {type?: string}).type === 'Feature') {
            poi.forEach((f: { geometry?: { type: string; coordinates: number[] }; properties?: { type?: string } }) => {
                if (f.geometry?.type === 'Point') {
                    flatPois.push([f.geometry.coordinates[1], f.geometry.coordinates[0], f.properties?.type || 'unknown', 'parser']);
                }
            });
        } else {
            flatPois = poi;
        }
    } else if (typeof poi === 'object' && poi !== null) {
        const pObj = poi as { type?: string; features?: Array<{ geometry?: { type: string; coordinates: number[] }; properties?: { type?: string } }>; [key: string]: unknown };
        if (pObj.type === 'FeatureCollection' && Array.isArray(pObj.features)) {
            pObj.features.forEach(f => {
                if (f.geometry?.type === 'Point') {
                    flatPois.push([f.geometry.coordinates[1], f.geometry.coordinates[0], f.properties?.type || 'unknown', 'parser']);
                }
            });
        } else {
            Object.keys(pObj).forEach(type => {
                const points = pObj[type];
                if (Array.isArray(points)) {
                    points.forEach((pt: unknown) => {
                        if (Array.isArray(pt)) flatPois.push([pt[0], pt[1], type, 'parser']);
                        else if (typeof pt === 'object' && pt !== null) {
                            const p = pt as { lat?: number; lng?: number; lon?: number; [index: number]: number };
                            flatPois.push([p.lat ?? p[0], p.lng ?? p.lon ?? p[1], type, 'parser']);
                        }
                    });
                }
            });
        }
    }

    const result: (NormalizedPoiPoint | null)[] = flatPois.map(rawP => {
        if (!rawP) return null;
        let lat: number = NaN, lng: number = NaN, type: string = '', source: string = 'parser';
        if (Array.isArray(rawP)) {
            lat = parseFloat(rawP[0]);
            lng = parseFloat(rawP[1]);
            type = rawP[2];
            source = rawP[3] || 'parser';
        } else if (typeof rawP === 'object') {
            const p = rawP as { lat?: string|number; lng?: string|number; lon?: string|number; type?: string; source?: string; [index: number]: string|number };
            lat = parseFloat((p.lat ?? p[0]) as string);
            lng = parseFloat((p.lng ?? p.lon ?? p[1]) as string);
            type = (p.type ?? p[2]) as string;
            source = (p.source ?? p[3] ?? 'parser') as string;
        }
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || !type) return null;
        return [lat, lng, type, source] as NormalizedPoiPoint;
    });
    
    return result.filter((item): item is NormalizedPoiPoint => item !== null);
};
