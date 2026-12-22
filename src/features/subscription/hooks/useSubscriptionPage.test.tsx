import { act, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSubscriptionPage } from './useSubscriptionPage';

const loading = { isLoading: true, isFree: true, subscription: { plan: 'free' } };
const realtor = { isLoading: false, isFree: false, subscription: { plan: 'realtor' } };
let state = loading;
vi.mock('../context/useSubscription', () => ({ useSubscription: () => state }));
beforeEach(() => { state = loading; });

it('preselects the active plan when the status arrives after the first render', () => {
  const { result, rerender } = renderHook(useSubscriptionPage, { wrapper: MemoryRouter });
  state = realtor; rerender();
  expect(result.current.selectedPlan).toBe('realtor');
  expect(result.current.isThisPlanActive).toBe(true);
});

it('does not override a plan the user already picked', () => {
  const { result, rerender } = renderHook(useSubscriptionPage, { wrapper: MemoryRouter });
  act(() => result.current.setSelectedPlan('weekly'));
  state = realtor; rerender();
  expect(result.current.selectedPlan).toBe('weekly');
});
