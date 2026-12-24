import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it } from 'vitest';
import { useGoBack } from './useGoBack';

const Page = () => <button onClick={useGoBack('/parent')}>back</button>;
const site = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/start" element={<Link to="/page">go</Link>} />
      <Route path="/page" element={<Page />} />
      <Route path="/parent" element={<p>parent</p>} />
    </Routes>
  </MemoryRouter>
);

it('leads to the parent page when the page was opened directly', () => {
  site('/page');
  fireEvent.click(screen.getByText('back'));
  expect(screen.getByText('parent')).toBeInTheDocument();
});

it('returns to the previous page of the site', () => {
  site('/start');
  fireEvent.click(screen.getByText('go'));
  fireEvent.click(screen.getByText('back'));
  expect(screen.getByText('go')).toBeInTheDocument();
});
