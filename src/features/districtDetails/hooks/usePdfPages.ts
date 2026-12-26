import { useLayoutEffect, useRef, useState } from 'react';
import { paginateCategories, PDF_COLUMNS, PDF_GAP_PX } from '../utils/pdfReport';

/**
 * Cards differ in height, so they are measured before they are divided into pages: first everything is drawn on page one
 * next to an empty page two, and before the browser paints the cards move to the pages where they fit.
 */
export const usePdfPages = <T>(cards: T[], gap = PDF_GAP_PX) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [divided, setDivided] = useState<{ cards: T[]; pages: T[][] } | null>(null);
  const pages = divided?.cards === cards ? divided.pages : null;

  useLayoutEffect(() => {
    if (pages || !reportRef.current) return;
    const grids = [...reportRef.current.querySelectorAll<HTMLElement>('[data-pdf-cards]')];
    const footer = reportRef.current.querySelector<HTMLElement>('[data-pdf-footer]');
    if (grids.length < 2 || !footer) return;
    const space = (grid: HTMLElement) => footer.offsetTop - gap - grid.offsetTop;
    // Cards of one row are stretched to the same height.
    const rowHeights = [...grids[0].children].filter((_, index) => index % PDF_COLUMNS === 0).map(card => (card as HTMLElement).offsetHeight);
    setDivided({ cards, pages: paginateCategories(cards, rowHeights, { first: space(grids[0]), next: space(grids[1]) }, gap) });
  }, [cards, gap, pages]);

  return { reportRef, pages: pages ?? [cards, []] };
};
