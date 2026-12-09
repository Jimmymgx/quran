import { Link, NavLink } from 'react-router-dom';
import { ExternalLink, LogOut } from 'lucide-react';
import { IslamicPatternBg, Logo, num } from '@/design-system';
import { DEMO_TEACHER_ID } from '@/data/mockData';
import { useStore } from '@/data/store';
import { navByRole, roleMeta, type Role } from '../navConfig';

const foot = 'flex items-center gap-3 rounded-lg px-3 py-2 text-body-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white';

export function Sidebar({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const counts = {
    applications: useStore((s) => s.applications.filter((a) => a.status === 'new').length),
    // the admin has to schedule and approve; the teacher only follows what is still waiting
    exams: useStore((s) => s.exams.filter((e) => (role === 'admin'
      ? e.status === 'requested' || e.status === 'graded'
      : e.status === 'requested' && s.students.find((x) => x.id === e.studentId)?.teacherId === DEMO_TEACHER_ID)).length),
  };
  return (
    <div className="on-dark relative flex h-full flex-col overflow-hidden bg-primary-900">
      <IslamicPatternBg />
      <div className="relative border-b border-white/10 px-4 py-4">
        <Link to="/" className="block w-fit" aria-label="المنارة - الموقع الرئيسي"><Logo variant="lockup" tone="light" size={40} /></Link>
        <p className="mt-3 w-fit rounded-md border border-gold-500/40 px-2 py-0.5 text-caption font-semibold text-gold-300">{roleMeta[role].portal}</p>
      </div>

      <nav className="scroll-on-dark relative flex-1 overflow-y-auto px-3 py-3" aria-label="التنقل الرئيسي">
        {navByRole[role].map((group) => (
          <div key={group.label} className="mb-4 last:mb-0">
            <p className="px-3 pb-1 text-[11px] font-semibold text-white/45">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon, end, badge }) => (
                <li key={to}>
                  <NavLink
                    to={to} end={end} onClick={onNavigate}
                    className={({ isActive }) => `relative flex items-center gap-3 rounded-lg px-3 py-2 text-body-sm font-medium transition-colors ${isActive
                      ? 'bg-white/10 text-white before:absolute before:inset-y-2 before:right-0 before:w-[3px] before:rounded-full before:bg-gold-500 [&>svg]:text-gold-300'
                      : 'text-white/75 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Icon size={17} aria-hidden />
                    <span className="flex-1">{label}</span>
                    {!!badge && counts[badge] > 0 && <span className="min-w-5 rounded-full bg-gold-500 px-1.5 text-center text-[11px] font-bold text-primary-900" aria-label={`${counts[badge]} بانتظار الإجراء`}>{num(counts[badge])}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-white/10 p-3">
        <Link to="/" className={foot} onClick={onNavigate}><ExternalLink size={16} aria-hidden />الموقع العام</Link>
        <Link to="/login" className={foot} onClick={onNavigate}><LogOut size={16} aria-hidden />تسجيل الخروج</Link>
      </div>
    </div>
  );
}
