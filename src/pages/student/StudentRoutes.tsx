import { Route, Routes } from 'react-router-dom';
import { DashboardLayout, NotFound } from '@/layouts';
import Achievements from './Achievements';
import Assignments from './Assignments';
import Certificates from './Certificates';
import Grades from './Grades';
import Home from './Home';
import Live from './Live';
import MemorizationMap from './MemorizationMap';
import Profile from './Profile';

export default function StudentRoutes() {
  return (
    <DashboardLayout role="student">
      <Routes>
        <Route index element={<Home />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="live" element={<Live />} />
        <Route path="map" element={<MemorizationMap />} />
        <Route path="grades" element={<Grades />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound home="/student" />} />
      </Routes>
    </DashboardLayout>
  );
}
