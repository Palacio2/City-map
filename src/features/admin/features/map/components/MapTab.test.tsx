import type { PropsWithChildren } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import MapTab from './MapTab';

// Mocks
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key
  })
}));

const mockUseActionGuard = vi.fn();
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({
  useActionGuard: () => mockUseActionGuard()
}));

const mockUseMapTab = vi.fn();
vi.mock('../hooks/useMapTab', () => ({
  useMapTab: () => mockUseMapTab()
}));

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: PropsWithChildren) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  GeoJSON: ({ children }: PropsWithChildren) => <div data-testid="geojson-layer">{children}</div>,
  Polygon: ({ children }: PropsWithChildren) => <div data-testid="polygon-layer">{children}</div>,
  Marker: ({ children }: PropsWithChildren) => <div data-testid="marker">{children}</div>,
  Popup: ({ children }: PropsWithChildren) => <div data-testid="popup">{children}</div>,
  Tooltip: ({ children }: PropsWithChildren) => <div data-testid="tooltip">{children}</div>,
  useMap: () => ({ fitBounds: vi.fn(), setView: vi.fn(), flyTo: vi.fn() })
}));

vi.mock('@/features/admin/core/ui/MapFitBounds', () => ({ MapFitBounds: () => null }));
vi.mock('@/features/admin/core/utils/emojiIcon', () => ({ createEmojiIcon: vi.fn() }));

vi.mock('react-leaflet-cluster', () => ({
  default: ({ children }: PropsWithChildren) => <div data-testid="marker-cluster-group">{children}</div>
}));

vi.mock('@react-leaflet/core', () => ({
  useLeafletContext: () => ({}),
  createPathComponent: (fn: unknown) => fn,
  createLayerComponent: (fn: unknown) => fn
}));

describe('MapTab Access Control Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const baseLogic = {
    t: (key: string) => key,
    countries: ['Ukraine'],
    selectedCountry: 'Ukraine',
    setSelectedCountry: vi.fn(),
    cities: [{ id: '1', name: 'Kyiv' }],
    selectedCity: '1',
    setSelectedCity: vi.fn(),
    geoData: { type: 'FeatureCollection', features: [] },
    mapCenter: [50.45, 30.52],
    mapZoom: 10,
    loadingMap: false,
    mapData: [{
      id: '1',
      name: 'Test Dist',
      geojson: {},
      fillColor: '#000',
      poi_data: []
    }],
    activeLayer: 'polygons',
    getLabelForKey: (k: string) => k
  };

  it('should render map and controls for super admin', () => {
    mockUseActionGuard.mockReturnValue({
      canDo: () => true
    });
    mockUseMapTab.mockReturnValue(baseLogic);

    render(<MapTab />);

    // Map should be visible
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
    
    // Country select should be visible (showing selected country)
    expect(screen.getByText('Ukraine')).toBeInTheDocument();
    
    // City select should be visible (showing selected city)
    expect(screen.getByText('Kyiv')).toBeInTheDocument();
  });

  it('should handle empty cities and countries lists correctly (restricted access)', () => {
    mockUseActionGuard.mockReturnValue({
      canDo: () => false // Let's say they have map access but no assigned cities
    });
    mockUseMapTab.mockReturnValue({
        ...baseLogic,
        countries: [],
        cities: [],
        selectedCountry: '',
        selectedCity: ''
    });

    render(<MapTab />);

    // Select options should still render but with only placeholder options
    expect(screen.getByText('admin_map.tab.country')).toBeInTheDocument();
    expect(screen.getByText('admin_map.tab.city')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    mockUseActionGuard.mockReturnValue({
      canDo: () => true
    });
    mockUseMapTab.mockReturnValue({
      ...baseLogic,
      loadingMap: true
    });

    render(<MapTab />);
    expect(screen.getByText('admin_map.tab.loading')).toBeInTheDocument();
  });
});

