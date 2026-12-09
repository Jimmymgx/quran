import { useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/layouts';
import { MessageThread } from '@/components/MessageThread';
import { actions } from '@/data/store';
import { useChild } from './mine';

export default function Messages() {
  const { child, name, halaqa, teacher, teacherWord, messages } = useChild();
  const unread = messages.some((m) => m.from === 'teacher' && !m.read);

  useEffect(() => { if (unread) actions.markMessagesRead(child.id, 'parent'); }, [unread, child.id]);

  return (
    <>
      <PageHeader title="الرسائل" summary={`محادثتكم مع ${teacherWord} بشأن ${name}.`} />
      <section className="card mx-auto max-w-3xl overflow-hidden" aria-label={teacher.name}>
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full text-body-sm font-bold text-white" style={{ background: teacher.avatarColor }}><ShieldCheck size={18} /></span>
          <div><h2 className="text-base font-bold">{teacher.name}</h2><p className="text-caption text-ink-muted">{halaqa.title}</p></div>
        </div>
        <MessageThread messages={messages} me="parent" otherName={teacher.name} onSend={(text) => actions.sendMessage(child.id, 'parent', text)} />
      </section>
    </>
  );
}
