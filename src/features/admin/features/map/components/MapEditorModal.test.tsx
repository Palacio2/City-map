import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { LeafletGeoViewerProps } from '@/features/admin/core/ui/LeafletGeoViewer';
import MapEditorModal from './MapEditorModal';

const viewer = vi.hoisted(() => ({ props: {} as LeafletGeoViewerProps }));
const modals = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
const fields = vi.hoisted(() => {
  const fieldsConfig = [
    { id: '1', key: 'school_count', label: 'Schools', type: 'integer', is_osm: true },
    { id: '2', key: 'residential_area_sqm', label: 'Area', type: 'numeric', is_osm: true },
    { id: '3', key: 'population', label: 'Population', type: 'integer', is_osm: false },
  ];
  return { fieldsConfig, metricGroups: [{ id: 'g', title: 'Group', fields: fieldsConfig }] };
});

vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => fields }));
vi.mock('@/features/admin/core/ui/LeafletGeoViewer', () => ({
  LeafletGeoViewer: (props: LeafletGeoViewerProps) => { viewer.props = props; return null; },
}));
vi.mock('@/shared/ui/CustomSelect', () => ({
  CustomSelect: ({ onChange }: { onChange: (value: string) => void }) => <button onClick={() => onChange('school_count')}>choose school</button>,
}));

// Coordinates are [longitude, latitude], as GeoJSON requires.
const square = { type: 'Polygon', coordinates: [[[30, 50], [31, 50], [31, 51], [30, 51], [30, 50]]] };
const createRow = () => ({ id: 'd', name: 'District', population: 9000, geojson: square, poi_data: [[50.1, 30.1, 'school', 'parser']] });
const addSchoolAt = (lat: number, lng: number) => {
  fireEvent.click(screen.getByText('choose school'));
  fireEvent.click(screen.getByText('admin_map.editor.click_map'));
  act(() => viewer.props.onMapClick?.({ latlng: { lat, lng } }));
};

beforeEach(() => vi.clearAllMocks());

it('applies point counts without zeroing metrics that are not points', () => {
  const onSave = vi.fn();
  render(<MapEditorModal isOpen onClose={vi.fn()} rowData={createRow()} onSaveMapData={onSave} />);
  addSchoolAt(50.5, 30.5);
  fireEvent.click(screen.getByText('admin_map.editor.apply'));
  expect(onSave).toHaveBeenCalledWith([[50.1, 30.1, 'school', 'parser'], [50.5, 30.5, 'school', 'manual']], { school_count: 2 });
});

it('writes a zero count after the last point of a type is deleted', () => {
  const onSave = vi.fn();
  render(<MapEditorModal isOpen onClose={vi.fn()} rowData={createRow()} onSaveMapData={onSave} />);
  act(() => viewer.props.onMarkerClick?.(0));
  fireEvent.click(screen.getByText('admin_map.editor.delete'));
  fireEvent.click(screen.getByText('admin_map.editor.apply'));
  expect(onSave).toHaveBeenCalledWith([], expect.objectContaining({ school_count: 0 }));
});

it('keeps unsaved points when the parent re-renders, as it does after an out-of-bounds alert', () => {
  const props = { isOpen: true, onClose: vi.fn(), onSaveMapData: vi.fn() };
  const { rerender } = render(<MapEditorModal {...props} rowData={createRow()} />);
  addSchoolAt(50.5, 30.5);
  addSchoolAt(10, 10);
  expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'admin_map.editor.out_of_bounds', 'error');
  rerender(<MapEditorModal {...props} rowData={createRow()} />);
  expect(viewer.props.pois).toHaveLength(2);
});

it('passes points as arrays, so a district without boundaries can be fitted by its points', () => {
  render(<MapEditorModal isOpen onClose={vi.fn()} rowData={{ ...createRow(), geojson: null }} onSaveMapData={vi.fn()} />);
  expect(Array.isArray(viewer.props.pois?.[0])).toBe(true);
  expect(viewer.props.pois?.[0].originalIndex).toBe(0);
});

it('asks before closing with edited points, but not without them', () => {
  const onClose = vi.fn();
  render(<MapEditorModal isOpen onClose={onClose} rowData={createRow()} onSaveMapData={vi.fn()} />);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledTimes(1);
  addSchoolAt(50.5, 30.5);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(modals.showConfirm).toHaveBeenCalledTimes(1);
});
