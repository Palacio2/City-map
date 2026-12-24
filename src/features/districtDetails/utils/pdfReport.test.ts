import { expect, it } from 'vitest';
import { paginateCategories } from './pdfReport';

const cards = ['a', 'b', 'c', 'd', 'e'];

it('fills a page only while the next row and its gap fit', () => {
  expect(paginateCategories(cards, [200, 276, 100], { first: 500, next: 900 })).toEqual([['a', 'b', 'c', 'd'], ['e']]);
  expect(paginateCategories(cards, [200, 277, 100], { first: 500, next: 900 })).toEqual([['a', 'b'], ['c', 'd', 'e']]);
});

it('never makes an endless row of pages for a card higher than a page', () => {
  expect(paginateCategories(cards, [950, 950, 100], { first: 500, next: 900 })).toEqual([[], ['a', 'b'], ['c', 'd'], ['e']]);
});
