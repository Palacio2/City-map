import { lazy } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { ROUTES } from '@shared/routes';
import MainLayout from '../layout/MainLayout';
import PrivateRoute from './PrivateRoute';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import { useGoogleAnalytics } from '@/shared/hooks/useGoogleAnalytics';

const DistrictMap = lazy(() => import('@/features/districtMap/pages/DistrictMap'));
const Contacts = lazy(() => import('@/features/contacts/pages/Contacts'));
const Subscription = lazy(() => import('@/features/subscription/pages/Subscription'));
const EarlyAccess = lazy(() => import('@/features/earlyAccess/pages/EarlyAccess'));
const Login = lazy(() => import('@/features/auth/pages/Login'));
const Register = lazy(() => import('@/features/auth/pages/Register'));
const ForgotPassword = lazy(() => import('@/features/auth/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/features/auth/pages/ResetPassword'));
const TermsOfService = lazy(() => import('@/pages/terms/TermsOfService'));
const PrivacyPolicy = lazy(() => import('@/pages/terms/PrivacyPolicy'));
const About = lazy(() => import('@/pages/about/About'));
const Payment = lazy(() => import('@/features/payment/pages/Payment'));
const RegisterSuccess = lazy(() => import('@/features/auth/pages/RegisterSuccess'));
const AuthCallback = lazy(() => import('@/features/auth/pages/AuthCallback'));
const PaymentSuccess = lazy(() => import('@/features/payment/pages/PaymentSuccess'));
const FavoritesPage = lazy(() => import('@/features/favorites/pages/FavoritesPage'));
const FaqPage = lazy(() => import('@/pages/faq/FaqPage'));
const NotFoundPage = lazy(() => import('@/pages/notFound/NotFoundPage'));
const StatsPage = lazy(() => import('@/features/stats/pages/StatsPage'));
const Comparison = lazy(() => import('@/features/stats/pages/DistrictComparisonPage'));
const AdminPanel = lazy(() => import('@/features/admin/shell/AdminPanel'));
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));

export default function AppRoutes() {
  useGoogleAnalytics(import.meta.env.VITE_GA_ID);

  return (
    <Routes>
      <Route path={ROUTES.home} element={<MainLayout />}>
        <Route path={`${ROUTES.admin}/*`} element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route index element={<DistrictMap />} />
        <Route path={`${ROUTES.city}/:country`} element={<DistrictMap />} />
        <Route path={`${ROUTES.map}/:country/:city`} element={<DistrictMap />} />
        <Route path={ROUTES.contacts} element={<Contacts />} />
        <Route path={ROUTES.about} element={<About />} />
        <Route path={ROUTES.faq} element={<FaqPage />} />
        <Route path={ROUTES.terms} element={<TermsOfService />} />
        <Route path={ROUTES.privacy} element={<PrivacyPolicy />} />
        <Route path={ROUTES.subscription} element={PAYMENTS_ENABLED ? <Subscription /> : <EarlyAccess />} />
        <Route path={ROUTES.login} element={<Login />} />
        <Route path={ROUTES.register} element={<Register />} />
        <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
        <Route path={ROUTES.resetPassword} element={<ResetPassword />} />
        <Route path={ROUTES.changePassword} element={<ResetPassword />} />
        <Route path={ROUTES.registerSuccess} element={<RegisterSuccess />} />
        <Route path={ROUTES.authCallback} element={<AuthCallback />} />
        <Route
          path={ROUTES.favorites}
          element={
            <PrivateRoute>
              <ProtectedRoute requiredPlan="premium">
                <FavoritesPage />
              </ProtectedRoute>
            </PrivateRoute>
          }
        />
        <Route path={ROUTES.stats}>
          <Route
            index
            element={
              <PrivateRoute>
                <ProtectedRoute requiredPlan="premium">
                  <StatsPage />
                </ProtectedRoute>
              </PrivateRoute>
            }
          />
          <Route
            path={ROUTES.comparison}
            element={
              <PrivateRoute>
                <ProtectedRoute requiredPlan="realtor">
                  <Comparison />
                </ProtectedRoute>
              </PrivateRoute>
            }
          />
        </Route>
        <Route path={ROUTES.profile}>
          <Route index element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        </Route>
        <Route
          path={ROUTES.payment}
          element={PAYMENTS_ENABLED ? <PrivateRoute><Payment /></PrivateRoute> : <Navigate to={ROUTES.subscription} replace />}
        />
        <Route path={ROUTES.paymentSuccess} element={<PaymentSuccess />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
