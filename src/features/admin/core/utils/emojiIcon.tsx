import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import { MAP_ICONS } from '@/shared/ui/mapIconRegistry';
import { MAP_COLORS } from './featureColors';

export const createEmojiIcon = (
    key: string,
    source?: string,
    fieldsConfig?: Record<string, { icon?: string }> | { key?: string; field_code?: string; icon?: string }[],
    size: number = 28,
    dbIconMap: Record<string, { icon?: string }> | null = null
): L.DivIcon => {
    let iconValue = dbIconMap?.[key]?.icon;
    if (!iconValue && fieldsConfig) {
        const cleanKey = key.replace('_count', '');
        const field = Array.isArray(fieldsConfig)
            ? fieldsConfig.find((f: { key?: string; field_code?: string; icon?: string }) => {
                const fKeyClean = (f.key || f.field_code || '').replace('_count', '');
                return fKeyClean === cleanKey;
            })
            : fieldsConfig[cleanKey] || fieldsConfig[`${cleanKey}_count`];
        iconValue = field?.icon;
    }
    iconValue = iconValue || '📍';
    const getCategoryColor = (str: string): string => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) hash += str.charCodeAt(i);
        return MAP_COLORS[hash % MAP_COLORS.length];
    };
    
    const uniqueColor = getCategoryColor(key);
    const borderColor = source === 'manual' ? '#3b82f6' : uniqueColor;
    const bgColor = source === 'manual' ? '#dbeafe' : '#ffffff';
    const fontSize = size > 28 ? 16 : 14;
    const IconComponent = Object.hasOwn(MAP_ICONS, iconValue) ? MAP_ICONS[iconValue] : null;
    // Only bundled icon components produce markup. Configuration strings remain
    // React text children, so Leaflet never interprets them as arbitrary HTML.
    const html = renderToString(
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: size, height: size, borderRadius: '50%', border: `2px solid ${borderColor}`,
            backgroundColor: bgColor, boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            fontSize, zIndex: 1000, padding: IconComponent ? 4 : 0,
        }}>
            {IconComponent ? <IconComponent style={{ color: uniqueColor, width: '100%', height: '100%' }} /> : iconValue}
        </div>
    );
    
    return L.divIcon({
        html,
        className: 'custom-emoji-marker',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -(size / 2)]
    });
};
