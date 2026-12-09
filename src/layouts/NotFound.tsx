import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/design-system';

/** Unknown address inside a portal. */
export function NotFound({ home }: { home: string }) {
  return (
    <div className="card">
      <EmptyState heading="h1" icon={Compass} title="الصفحة غير موجودة" action={<Link to={home} className="btn-primary">العودة إلى الرئيسية</Link>} />
    </div>
  );
}
