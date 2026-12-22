import { QueryClient } from '@tanstack/react-query';

/** Serves the auth session only; account data lives in AccountQueryProvider's client. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});
