import { act, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSubscriptionPage } from './useSubscriptionPage';

const loading = { isLoading: true, isRealtor: false, subscription: { plan: 'free' } };
const realtor = { isLoading: false, isRealtor: true, subscription: { plan: 'realtor' } };
let state = loading;
vi.mock('../context/useSubscription', () => ({ useSubscription: () => state }));
beforeEach(() => { state = loading; });

it('offers the realtor plan and marks it active when the status arrives', () => {
  const { result, rerender } = renderHook(useSubscriptionPage, { wrapper: MemoryRouter });
  expect(result.current.selectedPlan).toBe('realtor');
  expect(result.current.isThisPlanActive).toBe(false);
  state = realtor; rerender();
  expect(result.current.isThisPlanActive).toBe(true);
});

it('does not override a plan the user already picked', () => {
  const { result, rerender } = renderHook(useSubscriptionPage, { wrapper: MemoryRouter });
  act(() => result.current.setSelectedPlan('free'));
  state = realtor; rerender();
  expect(result.current.selectedPlan).toBe('free');
});
