import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export const EmptyState = ({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) => (
  <div className="flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-9 text-center">
    <Icon className="mb-3 size-7 text-ember" strokeWidth={1.5} />
    <p className="display text-lg">{title}</p>
    <div className="mt-1 text-sm text-ink-soft">{children}</div>
  </div>
);
