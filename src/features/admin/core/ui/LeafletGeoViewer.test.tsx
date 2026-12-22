import { useState, type ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeoFeatureData, NormalizedPoiPoint } from '../types/geo.types';
import { LeafletGeoViewer } from './LeafletGeoViewer';

const map = vi.hoisted(() => ({ fitBounds: vi.fn() }));
vi.mock('react-leaflet', () => ({
    MapContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    TileLayer: () => null,
    Marker: () => null,
    Tooltip: () => null,
    // Like the real layer, it reads `data` only when it is created.
    GeoJSON: function GeoJSON({ data }: { data: { features: { properties: { name: string } }[] } }) {
        const [initial] = useState(data);
        return <p data-testid="polygons">{initial.features.map(f => f.properties.name).join()}</p>;
    },
    useMap: () => map,
}));
vi.mock('react-leaflet-cluster', () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));

const district = (name: string): GeoFeatureData[] => [{
    name, geojson: { type: 'Polygon', coordinates: [[[0, 0], [0, 1], [1, 1], [0, 0]]] },
}];

describe('LeafletGeoViewer', () => {
    beforeEach(() => vi.clearAllMocks());
    afterEach(cleanup);

    it('redraws polygons when another city has the same number of districts', () => {
        const { rerender } = render(<LeafletGeoViewer mapData={district('Old city')} />);
        rerender(<LeafletGeoViewer mapData={district('New city')} />);
        expect(screen.getByTestId('polygons')).toHaveTextContent('New city');
    });

    it('does not move the map on unrelated renders or point edits', () => {
        const mapData = district('City');
        const pois: NormalizedPoiPoint[] = [[0, 0, 'schools', 'manual']];
        const { rerender } = render(<LeafletGeoViewer mapData={mapData} pois={pois} />);
        rerender(<LeafletGeoViewer mapData={mapData} pois={[...pois]} isAddingMode />);
        expect(map.fitBounds).toHaveBeenCalledOnce();

        rerender(<LeafletGeoViewer mapData={district('Other')} pois={pois} />);
        expect(map.fitBounds).toHaveBeenCalledTimes(2);
    });
});
