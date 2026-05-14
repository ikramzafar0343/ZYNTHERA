import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import DashboardLayout from '@components/layout/DashboardLayout';
import AdminLayout from '@components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import GlobalErrorBoundary from '@components/common/GlobalErrorBoundary';
import { ROUTES } from '@constants';

// Lazy load pages
const Welcome = lazy(() => import('@pages/Welcome'));
const Dashboard = lazy(() => import('@pages/Dashboard'));
const AIChatbot = lazy(() => import('@pages/AIChatbot'));
const MoodTracker = lazy(() => import('@pages/MoodTracker'));
const EmotionAnalysis = lazy(() => import('@pages/EmotionAnalysis'));
const Reports = lazy(() => import('@pages/Reports'));
const Recommendations = lazy(() => import('@pages/Recommendations'));
const Notifications = lazy(() => import('@pages/Notifications'));
const Settings = lazy(() => import('@pages/Settings'));
const Login = lazy(() => import('@pages/Login'));
const Register = lazy(() => import('@pages/Register'));
const ForgotPassword = lazy(() => import('@pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@pages/ResetPassword'));
const NotFound = lazy(() => import('@pages/NotFound'));

// Admin Pages
const AdminOverview = lazy(() => import('@pages/AdminOverview'));
const AdminUsers = lazy(() => import('@pages/AdminUsers'));
const AIMonitoring = lazy(() => import('@pages/AIMonitoring'));
const CrisisCenter = lazy(() => import('@pages/CrisisCenter'));
const AdminCMS = lazy(() => import('@pages/AdminCMS'));

const LoadingFallback = () => (
  <div className="flex h-screen w-full items-center justify-center bg-slate-50">
    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <Welcome />
      </Suspense>
    ),
  },
  {
    path: ROUTES.LOGIN,
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: ROUTES.REGISTER,
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <Register />
      </Suspense>
    ),
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ForgotPassword />
      </Suspense>
    ),
  },
  {
    path: ROUTES.RESET_PASSWORD,
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ResetPassword />
      </Suspense>
    ),
  },
  {
    errorElement: <GlobalErrorBoundary />,
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: ROUTES.ADMIN_DASHBOARD,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AdminOverview />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_USERS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AdminUsers />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_AI_MONITORING,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AIMonitoring />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_CRISIS_CENTER,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <CrisisCenter />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_CONTENT,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AdminCMS />
              </Suspense>
            ),
          },
          // Future admin routes will be added here
        ],
      },
    ],
  },
  {
    errorElement: <GlobalErrorBoundary />,
    element: <DashboardLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.DASHBOARD,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <Dashboard />
              </Suspense>
            ),
          },
          {
            path: ROUTES.CHATBOT,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AIChatbot />
              </Suspense>
            ),
          },
          {
            path: ROUTES.MOOD_TRACKER,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <MoodTracker />
              </Suspense>
            ),
          },
          {
            path: ROUTES.EMOTION_ANALYSIS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <EmotionAnalysis />
              </Suspense>
            ),
          },
          {
            path: ROUTES.REPORTS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <Reports />
              </Suspense>
            ),
          },
          {
            path: ROUTES.RECOMMENDATIONS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <Recommendations />
              </Suspense>
            ),
          },
          {
            path: ROUTES.NOTIFICATIONS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <Notifications />
              </Suspense>
            ),
          },
          {
            path: ROUTES.SETTINGS,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <Settings />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    errorElement: <GlobalErrorBoundary />,
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <NotFound />
      </Suspense>
    ),
  },
]);

const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
