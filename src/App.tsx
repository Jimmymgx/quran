import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ApplyPage from './pages/ApplyPage';
import DesignSystemPage from './pages/DesignSystemPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import { ScrollManager } from './components/ScrollManager';
import PlaceholderDashboard from './pages/PlaceholderDashboard';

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
      <Route path="/admin/*" element={<PlaceholderDashboard role="admin" />} />
      <Route path="/teacher/*" element={<PlaceholderDashboard role="teacher" />} />
      <Route path="/student/*" element={<PlaceholderDashboard role="student" />} />
      <Route path="/parent/*" element={<PlaceholderDashboard role="parent" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </div>
    </>
  );
}
