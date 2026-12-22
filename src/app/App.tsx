import { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from './routes/Routes';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { SubscriptionProvider } from '@/features/subscription/context/SubscriptionContext';
import { FavoritesProvider } from '@/features/favorites/context/FavoritesContext';
import { GlobalErrorBoundary } from '@/shared/components/GlobalErrorBoundary';
import '@/shared/i18n/i18n';
import './styles/client.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-body">
    <div className="w-12 h-12 border-4 border-t-accent border-borderClient rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <Suspense fallback={<PageLoader />}>
          <BrowserRouter>
            <AuthProvider>
              <SubscriptionProvider>
                <FavoritesProvider>
                  <div className="client-layout">
                    <GlobalErrorBoundary>
                      <Suspense fallback={<PageLoader />}>
                        <AppRoutes />
                      </Suspense>
                    </GlobalErrorBoundary>
                  </div>
                </FavoritesProvider>
              </SubscriptionProvider>
            </AuthProvider>
          </BrowserRouter>
        </Suspense>
      </HelmetProvider>
    </QueryClientProvider>
  );
}
