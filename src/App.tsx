import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LoadingSkeleton } from './design-system';
import ApplyPage from './pages/ApplyPage';
import DesignSystemPage from './pages/DesignSystemPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import { ScrollManager } from './components/ScrollManager';

// dashboards load on demand so the public site stays light
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes'));
const TeacherRoutes = lazy(() => import('./pages/teacher/TeacherRoutes'));
const StudentRoutes = lazy(() => import('./pages/student/StudentRoutes'));
const ParentRoutes = lazy(() => import('./pages/parent/ParentRoutes'));

const portal = (page: ReactNode) => <Suspense fallback={<div className="p-8"><LoadingSkeleton variant="card" /></div>}>{page}</Suspense>;

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
    <ScrollManager />
    {/* opacity-only route transition: no transform, so sticky/fixed children are unaffected and navigation is never delayed */}
    <div key={/^\/(admin|teacher|student|parent)(\/|$)/.exec(pathname)?.[1] ?? pathname} className="page-in">
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/apply" element={<ApplyPage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />
      <Route path="/admin/*" element={portal(<AdminRoutes />)} />
      <Route path="/teacher/*" element={portal(<TeacherRoutes />)} />
      <Route path="/student/*" element={portal(<StudentRoutes />)} />
      <Route path="/parent/*" element={portal(<ParentRoutes />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </div>
    </>
  );
}
