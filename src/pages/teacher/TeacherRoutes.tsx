import { Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from '@/design-system';
import { DashboardLayout, NotFound } from '@/layouts';
import { DEMO_TEACHER_ID } from '@/data/mockData';
import { useStore } from '@/data/store';
import Attendance from './Attendance';
import Exams from './Exams';
import Grades from './Grades';
import Live from './Live';
import Messages from './Messages';
import Notes from './Notes';
import Overview from './Overview';
import Recitation from './Recitation';
import StudentView from './StudentView';
import Students from './Students';

export default function TeacherRoutes() {
  const { pathname } = useLocation();
  const studentId = /^\/teacher\/students\/([^/]+)/.exec(pathname)?.[1];
  const detail = useStore((s) => s.students.find((x) => x.id === studentId && x.teacherId === DEMO_TEACHER_ID)?.name);

  return (
    <DashboardLayout role="teacher" detail={studentId ? detail ?? 'غير موجود' : undefined}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="recitation" element={<Recitation />} />
        <Route path="live" element={<Live />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentView />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="grades" element={<Grades />} />
        <Route path="exams" element={<Exams />} />
        <Route path="notes" element={<Notes />} />
        <Route path="messages" element={<Messages />} />
        <Route path="*" element={<NotFound home="/teacher" />} />
      </Routes>
      <Toaster />
    </DashboardLayout>
  );
}
