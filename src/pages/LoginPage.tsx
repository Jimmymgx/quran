import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, GraduationCap, Info, Shield, User, Users } from 'lucide-react';
import { IslamicPatternBg, Logo, TextInput } from '@/design-system';
import { useTitle } from '@/components/useTitle';
import { roleMeta, type Role } from '@/layouts';

const roles: { role: Role; icon: typeof Shield; hint: string }[] = [
  { role: 'student', icon: User, hint: 'الواجبات والحلقات والإنجازات' },
  { role: 'parent', icon: Users, hint: 'متابعة الأبناء والتقارير' },
  { role: 'teacher', icon: GraduationCap, hint: 'الحلقات والتسميع والطلاب' },
  { role: 'admin', icon: Shield, hint: 'إدارة المنصة والتقارير' },
];

export default function LoginPage() {
  useTitle('تسجيل الدخول');
  const [role, setRole] = useState<Role>('student');
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);
  const nav = useNavigate();
  const submit = (e: FormEvent) => { e.preventDefault(); nav(roleMeta[role].home); };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <aside className="on-dark relative hidden flex-col justify-between overflow-hidden bg-primary-800 p-10 lg:col-span-5 lg:flex">
        <IslamicPatternBg />
        <Link to="/" className="relative inline-flex items-center gap-2 text-body-sm text-white/75 hover:text-white"><ArrowRight size={16} aria-hidden />العودة إلى الموقع</Link>
        <div className="hero-in relative flex flex-col items-center text-center">
          <Logo variant="full" tone="light" size={190} />
          <p className="quran-text mt-8 max-w-xs text-xl text-gold-300">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</p>
        </div>
        <p className="relative text-caption text-white/60">نسخة تجريبية: الدخول يتم دون خادم، وتُستخدم بيانات عرض فقط.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 lg:col-span-7">
        <form onSubmit={submit} className="hero-in w-full max-w-md [--d:120ms]" aria-labelledby="login-h">
          <Link to="/" className="mb-6 block lg:hidden" aria-label="المنارة"><Logo variant="lockup" size={44} /></Link>
          <h1 id="login-h" className="text-h1">تسجيل الدخول</h1>
          <p className="mt-1 text-body-sm text-ink-muted">اختر نوع الحساب ثم أدخل بياناتك.</p>

          <fieldset className="mt-6">
            <legend className="label">أدخل بصفتك</legend>
            <div className="grid grid-cols-2 gap-2">
              {roles.map(({ role: r, icon: Icon, hint }) => {
                const on = role === r;
                return (
                  <label key={r} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors has-[:focus-visible]:shadow-ring ${on ? 'border-primary-800 bg-primary-50 ring-1 ring-primary-800' : 'border-line-strong bg-surface hover:border-primary-700/60'}`}>
                    <input type="radio" name="role" value={r} checked={on} onChange={() => setRole(r)} className="sr-only" />
                    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md ${on ? 'bg-primary-800 text-white' : 'bg-primary-100 text-primary-700'}`}><Icon size={16} aria-hidden /></span>
                    <span><span className="block text-body-sm font-semibold">{roleMeta[r].label}</span><span className="block text-[11px] leading-snug text-ink-muted">{hint}</span></span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 space-y-4">
            <TextInput label="البريد الإلكتروني" type="email" required key={role} defaultValue={`${role}@almanara.example`} dir="ltr" className="text-right" autoComplete="username" />
            <div>
              <label htmlFor="pw" className="label">كلمة المرور</label>
              <div className="relative">
                <input id="pw" type={show ? 'text' : 'password'} required defaultValue="demo1234" dir="ltr" autoComplete="current-password" className="input pl-11 text-right" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} className="absolute left-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-muted hover:text-primary-800">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-body-sm">
            <label className="inline-flex min-h-9 items-center gap-2"><input type="checkbox" defaultChecked className="h-4 w-4 accent-primary-800" />تذكّرني</label>
            <button type="button" className="link" onClick={() => setForgot(!forgot)} aria-expanded={forgot}>نسيت كلمة المرور؟</button>
          </div>
          {forgot && <p className="mt-3 flex gap-2 rounded-lg bg-info-soft p-3 text-body-sm text-info" role="status"><Info size={16} className="mt-0.5 shrink-0" aria-hidden />استعادة كلمة المرور غير مفعّلة في النسخة التجريبية؛ استخدم القيم المعبّأة للدخول.</p>}

          <button type="submit" className="btn-primary btn-lg mt-6 w-full">دخول إلى بوابة {roleMeta[role].label}</button>
          <p className="mt-5 text-center text-body-sm text-ink-muted">طالب جديد؟ <Link to="/apply" className="link">قدّم طلب التحاق</Link></p>
          {role === 'teacher' && <p className="mt-3 text-center text-caption text-ink-faint">حسابات المعلمين تُنشأ بدعوة من الإدارة ولا يوجد تسجيل ذاتي.</p>}
        </form>
      </main>
    </div>
  );
}
