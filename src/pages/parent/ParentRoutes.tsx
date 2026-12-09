import { useEffect } from 'react';
import { Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { num } from '@/design-system';
import { levelName } from '@/components/dashboard';
import { actions, useStore } from '@/data/store';
import { DashboardLayout, flatNav, NotFound } from '@/layouts';
import Attendance from './Attendance';
import Home from './Home';
import Messages from './Messages';
import Progress from './Progress';
import Recommendations from './Recommendations';
import Reports from './Reports';
import { firstName, useChildren } from './mine';

/** Chooses which child every parent page describes. */
function ChildSwitcher() {
  const { children, child } = useChildren();
  const messages = useStore((s) => s.messages);
  return (
    <div role="group" aria-label="اختيار الابن" className="mb-5 flex gap-2 overflow-x-auto pb-1 print:hidden">
      {children.map((c) => {
        const on = c.id === child.id;
        const unread = messages.filter((m) => m.studentId === c.id && m.teacherId === c.teacherId && m.from === 'teacher' && !m.read).length;
        return (
          <button key={c.id} type="button" aria-pressed={on} onClick={() => actions.selectChild(c.id)}
            className={`flex min-w-40 flex-1 items-center gap-2.5 rounded-xl border py-2 pl-3 pr-2 sm:flex-none sm:pl-4 text-right transition-colors ${on ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong bg-surface hover:border-primary-700'}`}>
            <span aria-hidden className={`grid h-9 w-9 place-items-center rounded-full text-body-sm font-bold ${on ? 'bg-gold-300 text-primary-900' : 'bg-primary-100 text-primary-800'}`}>{c.name[0]}</span>
            <span>
              <span className="block text-body-sm font-bold">{firstName(c.name)}</span>
              <span className={`block text-caption ${on ? 'text-primary-100' : 'text-ink-muted'}`}><span className="sr-only sm:not-sr-only">المستوى: </span>{levelName(c.levelId)}</span>
            </span>
            {unread > 0 && <span className="min-w-5 rounded-full bg-danger px-1 text-center text-[11px] font-bold leading-5 text-white">{num(unread)}<span className="sr-only"> رسالة غير مقروءة</span></span>}
          </button>
        );
      })}
    </div>
  );
}

export default function ParentRoutes() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const wanted = params.get('child');
  const known = flatNav('parent').some((i) => i.to === pathname.replace(/\/+$/, ''));
  const { child } = useChildren();

  // links from notifications name the child they are about
  useEffect(() => {
    if (!wanted) return;
    actions.selectChild(wanted);
    params.delete('child');
    setParams(params, { replace: true });
  }, [wanted, params, setParams]);

  return (
    <DashboardLayout role="parent">
      {known && <ChildSwitcher />}
      <div key={child.id} className="animate-fade-in">
        <Routes>
          <Route index element={<Home />} />
          <Route path="progress" element={<Progress />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="reports" element={<Reports />} />
          <Route path="recommendations" element={<Recommendations />} />
          <Route path="messages" element={<Messages />} />
          <Route path="*" element={<NotFound home="/parent" />} />
        </Routes>
      </div>
    </DashboardLayout>
  );
}
