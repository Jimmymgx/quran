import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { time12 } from '@/design-system';
import type { Message } from '@/types';

/** Contact details stay out of the thread. This is a check on this screen only; a server must repeat it. */
const contact = /(?:[0-9٠-٩][\s\-.]?){7,}|\S+@\S+|https?:\/\/|www\./i;

/** A conversation between one parent and one teacher, seen from `me`. */
export function MessageThread({ messages, me, otherName, onSend }: {
  messages: Message[]; me: Message['from']; otherName: string; onSend: (text: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const blocked = contact.test(draft);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [messages.length]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || blocked) return;
    onSend(draft.trim());
    setDraft('');
  };

  return (
    <div className="flex flex-col">
      <div ref={list} role="log" aria-label={`المحادثة مع ${otherName}`} tabIndex={0} className="max-h-[52vh] min-h-48 space-y-3 overflow-y-auto bg-warm px-4 py-4">
        {messages.length ? messages.map((m, i) => (
          <div key={m.id}>
            {messages[i - 1]?.date !== m.date && <p className="mb-3 text-center text-caption text-ink-faint">{m.date === DEMO_TODAY ? 'اليوم' : fmtDay(m.date)}</p>}
            <div className={`max-w-[85%] rounded-xl px-3.5 py-2 sm:max-w-[70%] ${m.from === me ? 'rounded-tr-sm bg-primary-100' : 'mr-auto rounded-tl-sm bg-surface ring-1 ring-line'}`}>
              <p className="sr-only">{m.from === me ? 'أنت' : otherName}:</p>
              <p className="whitespace-pre-wrap break-words text-body-sm">{m.text}</p>
              <p className="mt-0.5 text-[11px] text-ink-faint">{time12(m.time)}{m.from === me && ` · ${m.read ? 'قُرئت' : 'لم تُقرأ بعد'}`}</p>
            </div>
          </div>
        )) : <p className="py-8 text-center text-body-sm text-ink-muted">لا رسائل بعد. ابدأ المحادثة من الأسفل.</p>}
      </div>
      <form onSubmit={submit} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <label htmlFor={id} className="sr-only">رسالتك إلى {otherName}</label>
          <textarea id={id} rows={2} maxLength={600} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="اكتب رسالتك…" aria-invalid={blocked} aria-describedby={`${id}-hint`}
            className="min-w-0 flex-1 resize-none rounded-lg border border-line-strong bg-surface px-3 py-2 text-body-sm focus:border-primary-700 focus:outline-none focus:shadow-ring" />
          <button type="submit" className="btn-primary" disabled={!draft.trim() || blocked}><Send size={16} className="-scale-x-100" aria-hidden />إرسال</button>
        </div>
        <p id={`${id}-hint`} role={blocked ? 'alert' : undefined} className={`mt-1.5 text-caption ${blocked ? 'font-semibold text-danger' : 'text-ink-muted'}`}>
          {blocked ? 'لا يمكن إرسال أرقام الهواتف أو العناوين البريدية أو الروابط. احذفها ثم أرسل.' : 'المحادثة داخل المنصة، دون تبادل أرقام أو روابط. هذه نسخة تجريبية: لا يُرسَل شيء إلى خادم.'}
        </p>
      </form>
    </div>
  );
}
