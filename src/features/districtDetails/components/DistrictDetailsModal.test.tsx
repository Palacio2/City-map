import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import DistrictDetailsModal from './DistrictDetailsModal';

vi.mock('react-router-dom', () => ({ useParams: () => ({}) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }) }));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => ({ isFree: false, isRealtor: false }) }));
vi.mock('@/features/favorites/context/useFavorites', () => ({ useFavorites: () => ({ isFavorite: () => false, toggleFavorite: vi.fn() }) }));
vi.mock('@/shared/api/activityApi', () => ({ trackDistrictVisit: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/shared/hooks/usePdfExport', () => ({ usePdfExport: () => ({ isDownloading: false, downloadPdf: vi.fn() }) }));
vi.mock('@/shared/hooks/useImageToBase64', () => ({ useImageToBase64: () => null }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: ({ title }: { title: string }) => <div data-testid="seo">{title}</div> }));
vi.mock('./DistrictGeoMapModal', async () => {
  const { useDialog } = await import('@/shared/hooks/useDialog');
  return { default: function GeoMap({ onClose }: { onClose: () => void }) { return <div ref={useDialog<HTMLDivElement>(true, onClose)}>geo map</div>; } };
});
vi.mock('./DistrictPdfTemplate', () => ({ default: () => null }));
vi.mock('@/features/comments/components/DistrictComments', () => ({ DistrictComments: () => <div>comments of the district</div> }));

const makeDistrict = (id: string) => ({
  id, name: `District ${id}`, city: 'Kyiv', country: 'Ukraine', updated_at: null, filterData: { general: {} },
}) as unknown as TransformedDistrict;
const onClose = vi.fn();
const modal = (district: TransformedDistrict | null, isOpen = true) => (
  <DistrictDetailsModal district={district} selectedCategory={null} isOpen={isOpen} onClose={onClose} />
);

beforeEach(() => onClose.mockReset());

it('closes only the map on the first Escape', async () => {
  render(modal(makeDistrict('1')));
  fireEvent.click(screen.getByTitle('district.actions.view_map'));
  expect(await screen.findByText('geo map')).toBeInTheDocument();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByText('geo map')).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('opens the next district on its stats, not on the comments left open before', () => {
  const { rerender } = render(modal(makeDistrict('1')));
  fireEvent.click(screen.getByTitle('district.actions.comments'));
  expect(screen.getByText('comments of the district')).toBeInTheDocument();
  rerender(modal(null, false));
  rerender(modal(makeDistrict('2')));
  expect(screen.getByRole('dialog', { name: 'District 2' })).toBeInTheDocument();
  expect(screen.queryByText('comments of the district')).toBeNull();
});

it('takes the city from the district on pages without a city in the URL', () => {
  render(modal(makeDistrict('1')));
  expect(screen.getByTestId('seo')).toHaveTextContent('District 1, Kyiv');
});
