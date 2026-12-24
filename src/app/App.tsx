import { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from './routes/Routes';
import { AuthProvider } from '@/features/auth/context/AuthProvider';
import { SubscriptionProvider } from '@/features/subscription/context/SubscriptionProvider';
import { FavoritesProvider } from '@/features/favorites/context/FavoritesProvider';
import { GlobalErrorBoundary } from '@/shared/components/GlobalErrorBoundary';
import PageLoader from '@/shared/ui/PageLoader';
import DefaultSeo from './components/DefaultSeo';
import { queryClient } from './config/queryClient';
import './styles/client.css';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <Suspense fallback={<PageLoader />}>
          <BrowserRouter>
            <DefaultSeo />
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
