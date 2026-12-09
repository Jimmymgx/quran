import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { MessageThread } from '@/components/MessageThread';
import { DEMO_TEACHER_ID } from '@/data/mockData';
import { actions, useStore } from '@/data/store';

const key = (m?: { date: string; time: string }) => (m ? `${m.date} ${m.time}` : '');

export default function Messages() {
  const students = useStore((s) => s.students);
  const messages = useStore((s) => s.messages);
  const [params, setParams] = useSearchParams();

  const rows = students.filter((s) => s.teacherId === DEMO_TEACHER_ID).map((student) => {
    const thread = messages.filter((m) => m.studentId === student.id && m.teacherId === DEMO_TEACHER_ID);
    return { student, thread, last: thread[thread.length - 1], unread: thread.filter((m) => m.from === 'parent' && !m.read).length };
  }).sort((a, b) => key(b.last).localeCompare(key(a.last)));

  const current = rows.find((r) => r.student.id === params.get('student')) ?? rows[0];
  const open = (id: string) => setParams({ student: id }, { replace: true });

  useEffect(() => { if (current?.unread) actions.markMessagesRead(current.student.id, 'teacher'); }, [current?.unread, current?.student.id]);

  if (!current) return <PageHeader title="رسائل أولياء الأمور" summary="لا طلاب مسندين إليك." />;

  return (
    <>
      <PageHeader title="رسائل أولياء الأمور" summary="محادثة خاصة لكل طالب مع ولي أمره." />
      <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
        <nav aria-label="المحادثات" className="card max-h-64 overflow-y-auto lg:max-h-[70vh]">
          <ul className="divide-y divide-line">
            {rows.map(({ student, last, unread }) => (
              <li key={student.id}>
                <button type="button" onClick={() => open(student.id)} aria-current={student.id === current.student.id ? 'true' : undefined}
                  className={`flex w-full items-center gap-2 px-4 py-3 text-right transition-colors hover:bg-primary-50 ${student.id === current.student.id ? 'bg-primary-100' : ''}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-semibold">{student.name}</span>
                    <span className="block truncate text-caption text-ink-muted">{last ? last.text : 'لا رسائل بعد'}</span>
                  </span>
                  {unread > 0 && <span className="min-w-5 rounded-full bg-danger px-1 text-center text-[11px] font-bold leading-5 text-white">{num(unread)}<span className="sr-only"> غير مقروءة</span></span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <section className="card min-w-0 overflow-hidden" aria-label={`ولي أمر ${current.student.name}`}>
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-base font-bold">{current.student.parentName}</h2>
            <p className="text-caption text-ink-muted">ولي أمر {current.student.name}</p>
          </div>
          <MessageThread key={current.student.id} messages={current.thread} me="teacher" otherName={current.student.parentName}
            onSend={(text) => { actions.sendMessage(current.student.id, 'teacher', text); open(current.student.id); }} />
        </section>
      </div>
    </>
  );
}
