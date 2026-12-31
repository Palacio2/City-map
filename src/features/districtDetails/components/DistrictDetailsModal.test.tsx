import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import DistrictDetailsModal from './DistrictDetailsModal';

vi.mock('react-router-dom', () => ({ useParams: () => ({}) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }) }));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => pdf.plan }));
vi.mock('@/features/favorites/context/useFavorites', () => ({ useFavorites: () => ({ isFavorite: () => false, toggleFavorite: vi.fn() }) }));
vi.mock('@/shared/api/activityApi', () => ({ trackDistrictVisit: vi.fn().mockResolvedValue(undefined) }));
const pdf = vi.hoisted(() => ({ downloadPdf: vi.fn(), readAsDataUrl: vi.fn(), plan: { isGuest: false, isRealtor: false } }));
vi.mock('@/shared/hooks/usePdfExport', () => ({ usePdfExport: () => ({ isDownloading: false, downloadPdf: pdf.downloadPdf }) }));
vi.mock('@/shared/utils/readAsDataUrl', () => ({ readAsDataUrl: pdf.readAsDataUrl }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: ({ title }: { title: string }) => <div data-testid="seo">{title}</div> }));
vi.mock('./DistrictGeoMapModal', async () => {
  const { useDialog } = await import('@/shared/hooks/useDialog');
  return { default: function GeoMap({ onClose }: { onClose: () => void }) { return <div ref={useDialog<HTMLDivElement>(true, onClose)}>geo map</div>; } };
});
vi.mock('./DistrictPdfTemplate', () => ({ default: ({ photoOverride, brand }: { photoOverride: string; brand?: { agencyName: string; logo: string } | null }) => <div>report with {photoOverride} {brand?.agencyName} {brand?.logo}</div> }));
vi.mock('@/features/reportBrand/components/ExportSettingsModal', () => ({ default: ({ onConfirm }: { onConfirm: (data: object) => void }) => (
  <button onClick={() => onConfirm({ agencyName: 'Agency', phone: '', website: '', comments: '', logo: 'https://signed.invalid/logo' })}>generate</button>
) }));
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

it('loads the photo and builds the report only when a PDF is requested, once', async () => {
  pdf.plan = { isGuest: false, isRealtor: true };
  let finish = () => {};
  pdf.downloadPdf.mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
  pdf.readAsDataUrl.mockResolvedValue('data:photo');
  render(modal(makeDistrict('1')));
  expect(pdf.readAsDataUrl).not.toHaveBeenCalled();
  expect(screen.queryByText(/report with/)).toBeNull();
  fireEvent.click(screen.getByTitle('district.actions.download_pdf'));
  expect(await screen.findByText('report with data:photo')).toBeInTheDocument();
  await waitFor(() => expect(pdf.downloadPdf).toHaveBeenCalledExactlyOnceWith('district-pdf-container'));
  await act(async () => finish());
  expect(screen.queryByText(/report with/)).toBeNull();
});

it('gives a realtor a report with the agency and its logo, and nobody else', async () => {
  pdf.plan = { isGuest: false, isRealtor: false };
  pdf.downloadPdf.mockReset().mockReturnValue(new Promise<void>(() => {}));
  pdf.readAsDataUrl.mockImplementation(async (url: string) => url ? 'data:' + url : null);
  const { rerender } = render(modal(makeDistrict('1')));
  expect(screen.queryByTitle('district.actions.branded_pdf')).toBeNull();
  pdf.plan = { isGuest: false, isRealtor: true };
  rerender(modal(makeDistrict('1')));
  fireEvent.click(screen.getByTitle('district.actions.branded_pdf'));
  fireEvent.click(await screen.findByText('generate'));
  expect(await screen.findByText(/report with.*Agency data:https:\/\/signed\.invalid\/logo/)).toBeInTheDocument();
  expect(screen.queryByText('generate')).toBeNull();
});
