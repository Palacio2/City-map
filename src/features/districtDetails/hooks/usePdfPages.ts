import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { TransformedCategory, TransformedDistrict } from '@/shared/types/district.types';
import { getReportCategories, paginateCategories, PDF_COLUMNS, PDF_GAP_PX } from '../utils/pdfReport';

/**
 * Cards differ in height, so they are measured before they are divided into pages: first everything is drawn on page one
 * next to an empty page two, and before the browser paints the cards move to the pages where they fit.
 */
export const usePdfPages = (district: TransformedDistrict | null | undefined) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const categories = useMemo(() => district ? getReportCategories(district) : [], [district]);
  const [divided, setDivided] = useState<{ categories: TransformedCategory[]; pages: TransformedCategory[][] } | null>(null);
  const pages = divided?.categories === categories ? divided.pages : null;

  useLayoutEffect(() => {
    if (pages || !reportRef.current) return;
    const grids = [...reportRef.current.querySelectorAll<HTMLElement>('[data-pdf-cards]')];
    const footer = reportRef.current.querySelector<HTMLElement>('[data-pdf-footer]');
    if (grids.length < 2 || !footer) return;
    const space = (grid: HTMLElement) => footer.offsetTop - PDF_GAP_PX - grid.offsetTop;
    // Cards of one row are stretched to the same height.
    const rowHeights = [...grids[0].children].filter((_, index) => index % PDF_COLUMNS === 0).map(card => (card as HTMLElement).offsetHeight);
    setDivided({ categories, pages: paginateCategories(categories, rowHeights, { first: space(grids[0]), next: space(grids[1]) }) });
  }, [categories, pages]);

  return { reportRef, pages: pages ?? [categories, []] };
};
