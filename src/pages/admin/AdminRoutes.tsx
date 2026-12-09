import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from '@/design-system';
import { DashboardLayout, NotFound } from '@/layouts';
import { useStore } from '@/data/store';
import Applications from './Applications';
import Exams from './Exams';
import Levels from './Levels';
import Overview from './Overview';
import Reports from './Reports';
import Schedule from './Schedule';
import Settings from './Settings';
import StudentProfile from './StudentProfile';
import Students from './Students';
import Teachers from './Teachers';

export default function AdminRoutes() {
  const { pathname } = useLocation();
  const studentId = /^\/admin\/students\/([^/]+)/.exec(pathname)?.[1];
  const detail = useStore((s) => s.students.find((x) => x.id === studentId)?.name);

  return (
    <DashboardLayout role="admin" detail={studentId ? detail ?? 'غير موجود' : undefined}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentProfile />} />
        <Route path="teachers" element={<Teachers />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="levels" element={<Levels />} />
        <Route path="applications" element={<Applications />} />
        <Route path="exams" element={<Exams />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound home="/admin" />} />
      </Routes>
      <Toaster />
    </DashboardLayout>
  );
}
