import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { PublicLayout } from '@/layouts';
import { SelectInput, TextArea, TextInput, num } from '@/design-system';
import { useTitle } from '@/components/useTitle';
import { levelDetails } from '@/data/siteContent';

const steps = [
  { title: 'بيانات الطالب', hint: 'الاسم والعمر والقسم' },
  { title: 'بيانات ولي الأمر', hint: 'للتواصل بشأن الطلب' },
  { title: 'الحفظ الحالي', hint: 'ليُحدَّد اختبار المستوى' },
  { title: 'الموعد المفضّل', hint: 'الأيام ونوع الحلقة' },
];
const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const times = ['٤:٠٠ م', '٥:٠٠ م', '٦:٠٠ م', '٧:٠٠ م', '٨:٠٠ م'];
const hifzLabels: Record<string, string> = { none: 'لم يبدأ الحفظ', some: 'يحفظ سورًا قصيرة', amma: 'يحفظ جزء عمّ', more: 'يحفظ أكثر من جزء' };
const tajweedLabels: Record<string, string> = { none: 'لا يعرف الأحكام', basic: 'أساسيات (المدود والغنة)', good: 'جيد (الإخفاء والإدغام والمخارج)' };

type Form = { name: string; age: string; section: 'boys' | 'girls'; pname: string; phone: string; email: string; hifz: string; juz: string; tajweed: string; level: string; days: string[]; time: string; type: string; notes: string };
const init: Form = { name: '', age: '', section: 'boys', pname: '', phone: '', email: '', hifz: 'none', juz: '', tajweed: 'basic', level: '', days: [], time: '٥:٠٠ م', type: 'group', notes: '' };

function validate(step: number, f: Form): Partial<Record<string, string>> {
  const e: Partial<Record<string, string>> = {};
  if (step === 0) {
    if (f.name.trim().split(/\s+/).length < 2) e.name = 'أدخل الاسم الثنائي على الأقل';
    const a = Number(f.age); if (!a || a < 5 || a > 60) e.age = 'أدخل عمرًا بين ٥ و٦٠';
  }
  if (step === 1) {
    if (f.pname.trim().split(/\s+/).length < 2) e.pname = 'أدخل اسم ولي الأمر ثنائيًا';
    if (!/^[+\d\s-]{8,15}$/.test(f.phone)) e.phone = 'رقم الجوال غير صحيح';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'صيغة البريد غير صحيحة';
  }
  if (step === 2 && f.hifz === 'more') { const j = Number(f.juz); if (!j || j < 1 || j > 30) e.juz = 'أدخل عددًا بين ١ و٣٠'; }
  if (step === 3 && f.days.length === 0) e.days = 'اختر يومًا واحدًا على الأقل';
  return e;
}

export default function ApplyPage() {
  useTitle('طلب الالتحاق');
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(init);
  const [errs, setErrs] = useState<Partial<Record<string, string>>>({});
  const [sending, setSending] = useState(false);
  const prevStep = useRef(0);
  const back = step < prevStep.current;
  useEffect(() => { prevStep.current = step; }, [step]);
  const [ref, setRef] = useState<string | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((p) => ({ ...p, [k]: v })); setErrs((p) => ({ ...p, [k]: undefined })); };
  const toggleDay = (d: string) => set('days', f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d]);

  const summary = useMemo(() => [
    ['الطالب', f.name && `${f.name}${f.age ? ` · ${num(Number(f.age))} سنة` : ''}`],
    ['القسم', f.section === 'boys' ? 'بنين' : 'بنات'],
    ['ولي الأمر', f.pname],
    ['الحفظ الحالي', step >= 2 ? hifzLabels[f.hifz] : ''],
    ['المواعيد', f.days.length ? `${f.days.join('، ')} · ${f.time}` : ''],
  ] as const, [f, step]);

  const next = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(step, f); setErrs(e);
    if (Object.keys(e).length) return;
    if (step < 3) { setStep(step + 1); return; }
    setSending(true);
    setTimeout(() => { setSending(false); setRef(`MN-${String(Date.now()).slice(-6)}`); }, 900);
  };

  if (ref) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-xl px-4 py-16">
          <div className="card p-8 text-center">
            <CheckCircle2 size={52} className="mx-auto text-success" aria-hidden />
            <h1 className="mt-4 text-h1">تم تسجيل طلب الالتحاق</h1>
            <p className="mt-2 text-ink-muted">طلب الطالب <b className="text-primary-800">{f.name}</b> جاهز للمراجعة. سيُحدَّد موعد اختبار تحديد المستوى بعد المراجعة.</p>
            <p className="mt-5 inline-block rounded-lg bg-gold-100 px-4 py-2 text-body-sm">رقم الطلب التجريبي: <b className="tnum" dir="ltr">{ref}</b></p>
            <p className="mt-4 flex items-start justify-center gap-2 text-caption text-ink-muted"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />هذه نسخة تجريبية: لم يُرسل الطلب إلى أي خادم ولم تُحفظ بياناتك.</p>
            <div className="mt-6 flex justify-center gap-3"><Link to="/" className="btn-primary">العودة للرئيسية</Link><Link to="/login" className="btn-ghost">تسجيل الدخول</Link></div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="border-b border-line bg-warm"><div className="mx-auto max-w-page px-4 py-8"><p className="eyebrow">طلب التحاق</p><h1 className="mt-2 text-h1">ابدأ رحلة الحفظ</h1><p className="mt-1 text-ink-muted">أربع خطوات قصيرة. لا تستغرق أكثر من ثلاث دقائق.</p></div></div>
      <div className="mx-auto grid max-w-page gap-8 px-4 py-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ol className="mb-6 flex" aria-label="خطوات التسجيل">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-1 items-center last:flex-none" aria-current={i === step ? 'step' : undefined}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-body-sm font-bold transition-colors duration-300 ${i < step ? 'bg-primary-800 text-white' : i === step ? 'bg-gold-500 text-primary-900' : 'bg-surface text-ink-faint ring-1 ring-line-strong'}`}>{i < step ? <Check size={16} aria-hidden /> : num(i + 1)}</span>
                <span className={`mr-2 hidden text-body-sm font-semibold sm:block ${i === step ? 'text-primary-800' : 'text-ink-muted'}`}>{s.title}</span>
                {i < 3 && <span aria-hidden className="mx-3 h-0.5 flex-1 overflow-hidden bg-line-strong"><span className={`block h-full origin-right bg-primary-800 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${i < step ? 'scale-x-100' : 'scale-x-0'}`} /></span>}
              </li>
            ))}
          </ol>

          <form onSubmit={next} noValidate className={`card space-y-5 p-6 md:p-8 ${back ? 'step-back' : 'step-in'}`} key={step} aria-labelledby="step-h">
            <div><h2 id="step-h" className="text-h3">{steps[step].title}</h2><p className="text-body-sm text-ink-muted">{steps[step].hint}</p></div>

            {step === 0 && (<>
              <TextInput label="اسم الطالب" required value={f.name} onChange={(e) => set('name', e.target.value)} error={errs.name} placeholder="الاسم الأول واسم الأب" autoComplete="off" />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="العمر" required type="number" inputMode="numeric" value={f.age} onChange={(e) => set('age', e.target.value)} error={errs.age} />
                <SelectInput label="القسم" value={f.section} onChange={(e) => set('section', e.target.value as Form['section'])} hint="الأقسام منفصلة للبنين والبنات"><option value="boys">بنين</option><option value="girls">بنات</option></SelectInput>
              </div>
            </>)}

            {step === 1 && (<>
              <TextInput label="اسم ولي الأمر" required value={f.pname} onChange={(e) => set('pname', e.target.value)} error={errs.pname} autoComplete="name" />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="رقم الجوال" required type="tel" dir="ltr" className="text-right" value={f.phone} onChange={(e) => set('phone', e.target.value)} error={errs.phone} hint="للتواصل بشأن الطلب فقط" autoComplete="tel" />
                <TextInput label="البريد الإلكتروني (اختياري)" type="email" dir="ltr" className="text-right" value={f.email} onChange={(e) => set('email', e.target.value)} error={errs.email} autoComplete="email" />
              </div>
            </>)}

            {step === 2 && (<>
              <SelectInput label="مستوى الحفظ الحالي" value={f.hifz} onChange={(e) => set('hifz', e.target.value)}>{Object.entries(hifzLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</SelectInput>
              {f.hifz === 'more' && <TextInput label="عدد الأجزاء المحفوظة تقريبًا" type="number" inputMode="numeric" value={f.juz} onChange={(e) => set('juz', e.target.value)} error={errs.juz} />}
              <SelectInput label="مستوى التجويد" value={f.tajweed} onChange={(e) => set('tajweed', e.target.value)}>{Object.entries(tajweedLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</SelectInput>
              <SelectInput label="المستوى المتوقع (اختياري)" value={f.level} onChange={(e) => set('level', e.target.value)} hint="يعتمد المستوى النهائي على اختبار تحديد المستوى"><option value="">لا أعرف، يحدده الاختبار</option>{levelDetails.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</SelectInput>
              <p className="flex gap-2 rounded-lg bg-gold-100/70 p-3 text-body-sm"><Info size={16} className="mt-0.5 shrink-0 text-gold-700" aria-hidden />سيُحدَّد موعد اختبار تحديد المستوى بعد مراجعة الطلب.</p>
            </>)}

            {step === 3 && (<>
              <fieldset><legend className="label">الأيام المفضلة</legend>
                <div className="flex flex-wrap gap-2">{days.map((d) => <button key={d} type="button" aria-pressed={f.days.includes(d)} onClick={() => toggleDay(d)} className={`rounded-full border px-4 py-1.5 text-body-sm transition-colors ${f.days.includes(d) ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong bg-surface hover:border-primary-700'}`}>{d}</button>)}</div>
                {errs.days && <p className="hint !text-danger" role="alert">{errs.days}</p>}
              </fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput label="الوقت المفضل" value={f.time} onChange={(e) => set('time', e.target.value)}>{times.map((t) => <option key={t}>{t}</option>)}</SelectInput>
                <SelectInput label="نوع الحلقة" value={f.type} onChange={(e) => set('type', e.target.value)}><option value="group">جماعية</option><option value="individual">فردية</option></SelectInput>
              </div>
              <TextArea label="ملاحظات (اختياري)" value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="أي معلومة تفيد المعلم" />
            </>)}

            <div className="flex items-center justify-between border-t border-line pt-5">
              <button type="button" className="btn-ghost" disabled={step === 0 || sending} onClick={() => setStep(step - 1)}><ArrowRight size={16} aria-hidden />السابق</button>
              <button type="submit" className="btn-primary" disabled={sending}>{sending ? <><Loader2 size={16} className="animate-spin" aria-hidden />جارٍ الإرسال…</> : step === 3 ? 'إرسال الطلب' : <>التالي<ArrowLeft size={16} aria-hidden /></>}</button>
            </div>
          </form>
        </div>

        <aside className="lg:col-span-4" aria-label="ملخص الطلب">
          <div className="panel sticky top-24 p-5">
            <h2 className="text-base font-bold">ملخص الطلب</h2>
            <dl className="mt-3 divide-y divide-line text-body-sm">
              {summary.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-ink-muted">{k}</dt><dd className={`text-left font-medium ${v ? '' : 'text-ink-faint'}`}>{v || '—'}</dd></div>)}
            </dl>
            <p className="mt-3 text-caption text-ink-faint">لا تُحفظ البيانات في هذه النسخة التجريبية.</p>
          </div>
        </aside>
      </div>
    </PublicLayout>
  );
}
