import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Check, ChevronDown, LogOut } from 'lucide-react';
import { EmptyState, num } from '@/design-system';
import type { Notice } from '@/data/shellData';
import { useStore, type State } from '@/data/store';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { DEMO_PARENT_ID, DEMO_STUDENT_ID, DEMO_TEACHER_ID, levels } from '@/data/mockData';
import { passageText } from '@/components/dashboard';
import { roleMeta, type Role } from '../navConfig';
import { usePopover } from './usePopover';

const panel = 'fixed inset-x-3 top-16 z-50 animate-pop rounded-xl border border-line bg-surface shadow-lift sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2';

/** Read state lives for the browser session only (no server). */
const readIds = new Set<string>();

function adminNotices({ applications, exams, students, settings }: Pick<State, 'applications' | 'exams' | 'students' | 'settings'>): Notice[] {
  const nameOf = (id: string) => students.find((s) => s.id === id)?.name ?? '';
  return [
    ...(settings.notifyApplications ? applications.filter((a) => a.status === 'new').slice(0, 3).map((a) => ({ id: `n-${a.id}`, title: 'طلب التحاق جديد', detail: a.studentName, when: fmtDay(a.submittedAt), to: '/admin/applications', unread: true })) : []),
    ...(settings.notifyExams ? exams.filter((e) => e.status === 'graded' || e.status === 'requested').slice(0, 3).map((e) => ({
      id: `n-${e.id}-${e.status}`, title: e.status === 'graded' ? 'نتيجة تنتظر الاعتماد' : 'طلب اختبار ينتظر موعدًا', detail: nameOf(e.studentId), when: fmtDay(e.requestedAt), to: `/admin/exams?tab=${e.status}`, unread: true,
    })) : []),
  ];
}

function teacherNotices({ exams, students, messages }: Pick<State, 'exams' | 'students' | 'messages'>): Notice[] {
  const mine = students.filter((s) => s.teacherId === DEMO_TEACHER_ID);
  const nameOf = (id: string) => mine.find((s) => s.id === id)?.name;
  return [
    ...messages.filter((m) => m.teacherId === DEMO_TEACHER_ID && m.from === 'parent' && !m.read && nameOf(m.studentId)).slice(-3).reverse()
      .map((m) => ({ id: `t-${m.id}`, title: 'رسالة من ولي أمر', detail: nameOf(m.studentId)!, when: m.date === DEMO_TODAY ? 'اليوم' : fmtDay(m.date), to: `/teacher/messages?student=${m.studentId}`, unread: true })),
    ...exams.filter((e) => e.status === 'scheduled' && nameOf(e.studentId)).slice(0, 2)
      .map((e) => ({ id: `t-${e.id}`, title: 'موعد اختبار أحد طلابك', detail: nameOf(e.studentId)!, when: fmtDay(e.date!), to: '/teacher/exams', unread: true })),
    ...mine.filter((s) => s.status !== 'active').slice(0, 3)
      .map((s) => ({ id: `t-${s.id}`, title: 'طالب يحتاج متابعة', detail: s.name, when: 'هذا الأسبوع', to: `/teacher/students/${s.id}`, unread: false })),
  ];
}

function studentNotices({ exams, recitations }: Pick<State, 'exams' | 'recitations'>): Notice[] {
  const latest = recitations.find((r) => r.studentId === DEMO_STUDENT_ID);
  const mine = exams.filter((e) => e.studentId === DEMO_STUDENT_ID);
  const when = (date: string) => (date === DEMO_TODAY ? 'اليوم' : fmtDay(date));
  return [
    ...(latest?.homework ? [{ id: `s-hw-${latest.id}`, title: 'واجبك الحالي', detail: passageText(latest.homework), when: when(latest.date), to: '/student/assignments', unread: true }] : []),
    ...(latest ? [{ id: `s-ev-${latest.id}`, title: 'قُيّم تسميعك', detail: passageText(latest), when: when(latest.date), to: '/student/grades', unread: false }] : []),
    ...mine.filter((e) => e.status === 'scheduled').map((e) => ({ id: `s-${e.id}-s`, title: 'تحدد موعد اختبارك', detail: e.title, when: fmtDay(e.date!), to: '/student/grades', unread: true })),
    ...mine.filter((e) => e.status === 'approved' && e.date! >= '2026-11-01').map((e) => ({ id: `s-${e.id}-a`, title: 'شهادة جديدة', detail: e.title, when: when(e.date!), to: '/student/certificates', unread: true })),
  ];
}

function parentNotices({ exams, students, messages, notes }: Pick<State, 'exams' | 'students' | 'messages' | 'notes'>): Notice[] {
  const when = (date: string) => (date === DEMO_TODAY ? 'اليوم' : fmtDay(date));
  return students.filter((s) => s.parentId === DEMO_PARENT_ID).flatMap((s) => {
    const name = s.name.split(' ')[0];
    const to = (page: string) => `/parent/${page}?child=${s.id}`;
    const message = [...messages].reverse().find((m) => m.studentId === s.id && m.teacherId === s.teacherId && m.from === 'teacher' && !m.read);
    const note = notes.filter((n) => n.studentId === s.id && n.forParent).sort((a, b) => b.date.localeCompare(a.date))[0];
    return [
      ...(message ? [{ id: `p-${message.id}`, title: `رسالة بشأن ${name}`, detail: message.text, when: when(message.date), to: to('messages'), unread: true }] : []),
      ...(note ? [{ id: `p-${note.id}`, title: `توصية لـ${name}`, detail: note.text, when: when(note.date), to: to('recommendations'), unread: true }] : []),
      ...exams.filter((e) => e.studentId === s.id && e.status === 'scheduled').map((e) => ({ id: `p-${e.id}`, title: `موعد اختبار ${name}`, detail: e.title, when: fmtDay(e.date!), to: to('progress'), unread: true })),
      { id: `p-report-${s.id}`, title: `التقرير الشهري لـ${name}`, detail: 'تقرير شهر نوفمبر', when: 'هذا الشهر', to: to('reports'), unread: false },
    ];
  });
}

export function NotificationsMenu({ role }: { role: Role }) {
  const { open, setOpen, ref } = usePopover();
  const [, bump] = useState(0);
  const applications = useStore((s) => s.applications);
  const exams = useStore((s) => s.exams);
  const students = useStore((s) => s.students);
  const settings = useStore((s) => s.settings);
  const recitations = useStore((s) => s.recitations);
  const messages = useStore((s) => s.messages);
  const notes = useStore((s) => s.notes);
  const items = role === 'admin' ? adminNotices({ applications, exams, students, settings })
    : role === 'teacher' ? teacherNotices({ exams, students, messages })
    : role === 'student' ? studentNotices({ exams, recitations })
    : parentNotices({ exams, students, messages, notes });
  const isUnread = (n: Notice) => n.unread && !readIds.has(n.id);
  const unread = items.filter(isUnread).length;
  const markRead = (ids: string[]) => { ids.forEach((id) => readIds.add(id)); bump((v) => v + 1); };

  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true"
        aria-label={unread ? `الإشعارات، ${unread} غير مقروءة` : 'الإشعارات'} className="btn-quiet relative !p-2.5">
        <Bell size={19} aria-hidden />
        {unread > 0 && <span className="absolute left-0.5 top-0.5 min-w-4 rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">{num(unread)}</span>}
      </button>
      {open && (
        <section className={`${panel} sm:w-80`} aria-label="الإشعارات">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <h2 className="text-body-sm font-bold">الإشعارات</h2>
            <button type="button" className="btn-quiet btn-sm" disabled={!unread} onClick={() => markRead(items.map((n) => n.id))}><Check size={14} aria-hidden />تعليم الكل كمقروء</button>
          </div>
          {items.length ? (
            <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <Link to={n.to} onClick={() => { markRead([n.id]); setOpen(false); }} className="flex gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
                    <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${isUnread(n) ? 'bg-gold-500' : 'bg-transparent'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-body-sm ${isUnread(n) ? 'font-bold' : 'font-medium'}`}>{n.title}{isUnread(n) && <span className="sr-only"> (غير مقروء)</span>}</span>
                      <span className="block text-caption text-ink-muted">{n.detail}</span>
                      <span className="block text-[11px] text-ink-faint">{n.when}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={BellOff} title="لا إشعارات" />}
          <p className="border-t border-line px-4 py-2 text-[11px] text-ink-faint">إشعارات تجريبية للعرض.</p>
        </section>
      )}
    </div>
  );
}

/** The student's level can change when a promotion is approved. */
function useRoleSub(role: Role) {
  const levelId = useStore((s) => s.students.find((x) => x.id === DEMO_STUDENT_ID)?.levelId);
  return role === 'student' ? `المستوى: ${levels.find((l) => l.id === levelId)?.name ?? ''}` : roleMeta[role].sub;
}

const initial = (name: string) => name.replace(/^(أ\.|الشيخ|الأستاذة|الأستاذ)\s*/, '')[0];

export function UserMenu({ role }: { role: Role }) {
  const { open, setOpen, ref } = usePopover();
  const meta = roleMeta[role];
  const sub = useRoleSub(role);
  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true"
        className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-primary-100">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-800 text-body-sm font-bold text-gold-300" aria-hidden>{initial(meta.user)}</span>
        <span className="sr-only">حساب </span>
        <span className="sr-only text-right leading-tight xl:not-sr-only xl:block">
          <span className="block text-body-sm font-semibold">{meta.user}</span>
          <span className="block text-[11px] text-ink-muted">{meta.label} · {sub}</span>
        </span>
        <ChevronDown size={14} className="hidden text-ink-muted sm:block" aria-hidden />
      </button>
      {open && (
        <div className={`${panel} sm:w-72`}>
          <div className="border-b border-line px-4 py-3">
            <p className="text-body-sm font-bold">{meta.user}</p>
            <p className="text-caption text-ink-muted">{meta.label} · {sub}</p>
          </div>
          <div className="p-2">
            <p className="px-2 pb-1 text-[11px] font-semibold text-ink-faint">تبديل البوابة (للعرض التجريبي)</p>
            {(Object.keys(roleMeta) as Role[]).map((r) => (
              <Link key={r} to={roleMeta[r].home} onClick={() => setOpen(false)} aria-current={r === role ? 'true' : undefined}
                className={`flex items-center justify-between rounded-lg px-2 py-2 text-body-sm hover:bg-primary-50 ${r === role ? 'font-bold text-primary-800' : ''}`}>
                {roleMeta[r].portal}{r === role && <Check size={14} aria-hidden />}
              </Link>
            ))}
          </div>
          <div className="border-t border-line p-2">
            <Link to="/login" className="flex items-center gap-2 rounded-lg px-2 py-2 text-body-sm text-danger hover:bg-danger-soft"><LogOut size={15} aria-hidden />تسجيل الخروج</Link>
          </div>
        </div>
      )}
    </div>
  );
}
