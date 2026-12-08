import { useState } from 'react';
import { ArrowLeft, Check, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { num } from '@/design-system';
import { levelDetails } from '@/data/siteContent';
import { Photo } from './Photo';

export function LevelExplorer() {
  const [idx, setIdx] = useState(0);
  const l = levelDetails[idx];
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-4">
        <div role="tablist" aria-orientation="vertical" aria-label="المستويات التعليمية" className="relative flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
          <span aria-hidden className="absolute bottom-[33px] right-[29px] top-[33px] hidden w-0.5 bg-line-strong lg:block"><span className="block h-full w-full origin-top bg-gold-500 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: `scaleY(${idx / (levelDetails.length - 1)})` }} /></span>
          {levelDetails.map((d, i) => {
            const on = i === idx;
            return (
              <button key={d.id} id={`lv-${d.id}`} role="tab" type="button" aria-selected={on} aria-controls="lv-panel" onClick={() => setIdx(i)}
                className={`relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-right transition-[background-color,color,box-shadow] duration-300 ${on ? 'bg-primary-800 text-white shadow-raised' : 'hover:bg-primary-100'}`}>
                <span className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-body-sm font-bold transition-all duration-300 ${on ? 'scale-110' : ''} ${on ? 'bg-gold-500 text-primary-900' : i < idx ? 'bg-primary-800 text-white' : 'bg-surface text-ink-muted ring-1 ring-line-strong'}`}>{i < idx ? <Check size={15} aria-hidden /> : num(i + 1)}</span>
                <span className="whitespace-nowrap"><span className="block text-body font-semibold">{d.name}</span><span className={`block text-caption ${on ? 'text-white/70' : 'text-ink-muted'}`}>{d.tag}</span></span>
              </button>
            );
          })}
        </div>
        <Photo src="home/programs" alt="طالب صغير منهمك في مراجعة محفوظه من المصحف في ركن هادئ" ratio="aspect-[2/1]" className="mt-6 hidden rounded-xl lg:block" position="object-[50%_35%]" sizes="26rem" />
      </div>

      <div id="lv-panel" role="tabpanel" aria-labelledby={`lv-${l.id}`} key={l.id} className="card flex animate-fade-up flex-col p-6 md:p-8 lg:col-span-8">
        <p className="eyebrow">المستوى {['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][idx]}</p>
        <h3 className="mt-2 text-h2">{l.name}</h3>
        <p className="mt-2 flex items-start gap-2 text-body font-medium text-primary-700"><Target size={18} className="mt-1 shrink-0 text-gold-700" aria-hidden />{l.objective}</p>
        <p className="mt-3 text-ink-muted">{l.description}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="panel p-4"><p className="text-caption font-semibold text-gold-700">الجاهزية المطلوبة</p><p className="mt-1 text-body-sm">{l.readiness}</p></div>
          <div className="panel p-4"><p className="text-caption font-semibold text-gold-700">معيار الانتقال</p><p className="mt-1 text-body-sm">{l.criteria}</p></div>
        </div>
        <p className="mt-6 text-body-sm font-semibold">مخرجات التعلم</p>
        <ul className="mb-7 mt-2 grid gap-2 sm:grid-cols-3">
          {l.outcomes.map((o) => <li key={o} className="flex items-start gap-2 text-body-sm"><Check size={16} className="mt-1 shrink-0 text-success" aria-hidden />{o}</li>)}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <Link to="/apply" className="btn-primary">سجّل في هذا المستوى<ArrowLeft size={16} aria-hidden /></Link>
          <div className="flex gap-2"><button type="button" className="btn-ghost btn-sm" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>السابق</button><button type="button" className="btn-ghost btn-sm" disabled={idx === levelDetails.length - 1} onClick={() => setIdx(idx + 1)}>التالي</button></div>
        </div>
      </div>
    </div>
  );
}
