import type { GeoFeatureData } from '../types/geo.types';

export const MAP_COLORS: string[] = [
    '#3b82f6', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6',
    '#06b6d4', '#84cc16', '#d946ef', '#ea580c', '#6366f1'
];

export const assignColorsToFeatures = <T extends GeoFeatureData>(validData: T[]): (T & { fillColor: string })[] => {
    const coloredData: (T & { fillColor: string })[] = [];
    validData.forEach(d => {
        const usedColors = new Set<string>();
        coloredData.forEach(cd => {
            const b1 = d.geojson?.bbox;
            const b2 = cd.geojson?.bbox;
            if (b1 && b2 && !(b2[0] > b1[2] || b2[2] < b1[0] || b2[1] > b1[3] || b2[3] < b1[1])) {
                usedColors.add(cd.fillColor);
            }
        });
        const availableColor = MAP_COLORS.find(c => !usedColors.has(c)) || MAP_COLORS[Math.floor(Math.random() * MAP_COLORS.length)];
        coloredData.push({ ...d, fillColor: availableColor });
    });
    return coloredData;
};
