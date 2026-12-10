import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarClock, CheckCircle2, Lightbulb } from 'lucide-react';
import { StatusBadge, num, pct } from '@/design-system';
import { AttendanceDots, Panel, levelName, passageText, timeRange } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay, fmtMonth, weekDays, dayIndex } from '@/data/demoDate';
import { attentionItems, compare, compareCount, monthReport, reportMonths } from '@/data/parent';
import { homeworkKind } from '@/data/student';
import { useChild } from './mine';
import { isGraded } from '@/data/selectors';

export default function Home() {
  const { child, name, halaqa, teacher, teacherWord, next, log, records, notes, messages, exams, done } = useChild();
  const latest = log[0];
  const attention = attentionItems({ student: child, log, records, notes, messages, done });
  const exam = exams.find((e) => e.status !== 'approved');
  const [older, last] = reportMonths.slice(0, 2).map((m) => monthReport(child, log, records, m));
  const olderName = fmtMonth(`${older.month}-01`);
  const nextDay = next ? (next.date === DEMO_TODAY ? 'اليوم' : `${weekDays[dayIndex(next.date)]}، ${fmtDay(next.date)}`) : '';

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden" aria-label={`ملخص ${name}`}>
        <div className="flex flex-wrap items-start justify-between gap-4 p-5">
          <div className="min-w-0">
            <h1 className="text-h2">{child.name}</h1>
            <p className="mt-1 text-body-sm text-ink-muted">المستوى: {levelName(child.levelId)} · {halaqa.title} · مع {teacher.name}</p>
          </div>
          <Link to="/parent/messages" className="btn-ghost">مراسلة {teacherWord}</Link>
        </div>
        <dl className="grid gap-px border-t border-line bg-line sm:grid-cols-3">
          <div className="bg-surface px-5 py-3">
            <dt className="text-caption text-ink-muted">المحفوظ</dt>
            <dd className="tnum text-xl font-bold text-primary-800">{num(child.totalJuz)} من {num(30)} جزءًا</dd>
            <dd aria-hidden className="mt-2 h-2 rounded-full bg-primary-50"><span className="block h-full rounded-full bg-primary-600" style={{ width: `${(child.totalJuz / 30) * 100}%` }} /></dd>
          </div>
          <div className="bg-surface px-5 py-3">
            <dt className="text-caption text-ink-muted">متوسط التسميع</dt>
            <dd className="tnum text-xl font-bold text-primary-800">{isGraded(child) ? `${num(child.avgGrade)} من ${num(100)}` : '—'}</dd>
            {isGraded(child) && <dd className="mt-1"><StatusBadge kind="grade" score={child.avgGrade} /></dd>}
          </div>
          <div className="bg-surface px-5 py-3">
            <dt className="text-caption text-ink-muted">الحضور في الأسابيع الثمانية</dt>
            <dd className="tnum text-xl font-bold text-primary-800">{pct(child.attendanceRate)}</dd>
          </div>
        </dl>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Panel title="ما يحتاج انتباهكم" flush>
            {attention.length ? (
              <ul className="divide-y divide-line">
                {attention.map((a) => (
                  <li key={a.id}>
                    <Link to={a.to} className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
                      <span aria-hidden className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${a.urgent ? 'bg-warning' : 'bg-gold-300'}`} />
                      <span className="min-w-0 flex-1"><span className="block text-body-sm font-bold">{a.title}</span><span className="line-clamp-2 text-body-sm text-ink-muted">{a.detail}</span></span>
                      <ArrowLeft size={15} className="mt-1.5 shrink-0 text-ink-faint transition-transform group-hover:-translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="flex items-center justify-center gap-2 px-4 py-6 text-body-sm font-semibold text-success"><CheckCircle2 size={18} aria-hidden />لا شيء يحتاج تدخلكم الآن.</p>}
          </Panel>

          <Panel title="الواجب الحالي وآخر تقييم" to="/parent/progress" toLabel="التقدم">
            {latest ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-gold-100/60 p-3">
                  <p className="text-caption font-semibold text-gold-700">{latest.homework ? `الواجب: ${homeworkKind(latest.homework, child.totalJuz)}` : 'الواجب'}</p>
                  <p className="mt-1 text-body-sm font-semibold">{latest.homework ? passageText(latest.homework) : 'لم يُحدَّد واجب بعد.'}</p>
                </div>
                <div>
                  <p className="text-caption text-ink-muted">آخر تسميع · {latest.date === DEMO_TODAY ? 'اليوم' : fmtDay(latest.date)}</p>
                  <p className="mt-1 text-body-sm font-semibold">{passageText(latest)}</p>
                  <p className="mt-2"><StatusBadge kind="grade" score={latest.total} showScore /></p>
                </div>
                {latest.errorNotes && <p className="rounded-lg bg-primary-50 px-3 py-2 text-body-sm sm:col-span-2">ملاحظة {teacherWord}: {latest.errorNotes}</p>}
              </div>
            ) : <p className="text-body-sm text-ink-muted">يظهر بعد أول تسميع.</p>}
          </Panel>

          <Panel title={`${fmtMonth(`${last.month}-01`)} مقارنة بـ${olderName}`} hint="آخر شهرين مكتملين" to="/parent/reports" toLabel="التقارير" flush>
            <dl className="grid gap-px bg-line sm:grid-cols-3">
              {[
                ['متوسط التسميع', last.grade === undefined ? '—' : num(last.grade), compare(last.grade, older.grade, olderName, num)],
                ['نسبة الحضور', last.rate === undefined ? '—' : pct(last.rate), compare(last.rate, older.rate, olderName, pct)],
                ['تسميعات مسجلة', num(last.recitations.length), compareCount(last.recitations.length, older.recitations.length, olderName, num)],
              ].map(([label, value, note]) => (
                <div key={label} className="bg-surface px-4 py-3">
                  <dt className="text-caption text-ink-muted">{label}</dt>
                  <dd className="tnum text-xl font-bold text-primary-800">{value}</dd>
                  <dd className="text-caption text-ink-muted">{note}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title={next?.status === 'live' ? 'الحلقة جارية الآن' : 'الحلقة القادمة'}>
            {next ? (
              <p className="flex gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${next.status === 'live' ? 'bg-gold-100 text-gold-700' : 'bg-primary-100 text-primary-700'}`}><CalendarClock size={20} aria-hidden /></span>
                <span><span className="block font-bold text-primary-800">{halaqa.title}</span><span className="block text-body-sm text-ink-muted">{nextDay} · {timeRange(halaqa)}</span></span>
              </p>
            ) : <p className="text-body-sm text-ink-muted">لا جلسات خلال الأيام القادمة.</p>}
            {exam && <p className="mt-3 border-t border-line pt-3 text-body-sm">{exam.title}: <b className="text-gold-700">{exam.status === 'scheduled' ? `موعده ${fmtDay(exam.date!)}` : exam.status === 'graded' ? 'بانتظار اعتماد النتيجة' : 'بانتظار تحديد الموعد'}</b></p>}
          </Panel>

          <Panel title="آخر توصية للبيت" to="/parent/recommendations">
            {notes[0] ? (
              <p className="flex gap-3"><Lightbulb size={19} className="mt-1 shrink-0 text-gold-700" aria-hidden /><span><span className="block text-body-sm">{notes[0].text}</span><span className="mt-1 block text-caption text-ink-muted">{fmtDay(notes[0].date)}</span></span></p>
            ) : <p className="text-body-sm text-ink-muted">لا توصيات بعد.</p>}
          </Panel>

          <Panel title="آخر الحلقات" to="/parent/attendance" toLabel="التقويم">
            <AttendanceDots records={records.slice(-8)} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
