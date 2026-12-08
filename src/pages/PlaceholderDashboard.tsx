import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Check, Compass, Hammer } from 'lucide-react';
import { EmptyState, LoadingSkeleton } from '@/design-system';
import { DashboardLayout, PageHeader, flatNav, roleMeta, type Role } from '@/layouts';

/** Short simulated fetch so the loading state is part of the shell from the start. */
function useDemoLoading(key: string) {
  const [loaded, setLoaded] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(key), 350);
    return () => window.clearTimeout(t);
  }, [key]);
  return loaded !== key;
}

/** Shell-only pages: the real content of each role arrives in its own phase. */
export default function PlaceholderDashboard({ role }: { role: Role }) {
  const { pathname } = useLocation();
  const loading = useDemoLoading(pathname);
  const items = flatNav(role);
  const page = items.find((i) => i.to === pathname.replace(/\/+$/, ''));
  const home = roleMeta[role].home;

  return (
    <DashboardLayout role={role}>
      {!page ? (
        <div className="card"><EmptyState icon={Compass} title="الصفحة غير موجودة" description="قد يكون الرابط غير صحيح." action={<Link to={home} className="btn-primary">العودة إلى الرئيسية</Link>} /></div>
      ) : (
        <>
          <PageHeader title={page.label} summary={page.summary} />
          {loading ? <LoadingSkeleton variant="card" rows={4} /> : (
            <div className="animate-fade-in space-y-6">
              <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
                <div className="card grid place-items-center">
                  <EmptyState icon={Hammer} title="هذه الصفحة قيد البناء" description="الهيكل والتنقل جاهزان، ويُضاف المحتوى في المرحلة القادمة الخاصة بهذه البوابة." />
                </div>
                <section className="panel p-5" aria-labelledby="planned-h">
                  <h2 id="planned-h" className="text-base font-bold">ما ستتضمنه</h2>
                  <ul className="mt-3 space-y-2">
                    {page.planned.map((p) => <li key={p} className="flex gap-2 text-body-sm"><Check size={16} className="mt-1 shrink-0 text-gold-700" aria-hidden />{p}</li>)}
                  </ul>
                </section>
              </div>

              {page.to === home && (
                <section aria-labelledby="sections-h">
                  <h2 id="sections-h" className="mb-3 text-base font-bold">أقسام {roleMeta[role].portal}</h2>
                  <ul className="card grid gap-px overflow-hidden bg-line sm:grid-cols-2">
                    {items.filter((i) => i.to !== home).map(({ to, label, summary, icon: Icon }) => (
                      <li key={to} className="bg-surface sm:last:odd:col-span-2">
                        <Link to={to} className="group flex h-full items-center gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-100 text-primary-700"><Icon size={17} aria-hidden /></span>
                          <span className="min-w-0 flex-1"><span className="block text-body-sm font-semibold">{label}</span><span className="block text-caption text-ink-muted">{summary}</span></span>
                          <ArrowLeft size={15} className="text-ink-faint transition-transform group-hover:-translate-x-1" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
