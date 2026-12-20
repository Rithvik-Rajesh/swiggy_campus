import type { ReactNode } from 'react';

interface Props { title: string; description?: string; action?: ReactNode; children: ReactNode }

export const Section = ({ title, description, action, children }: Props) => (
  <section>
    <header className="mb-3.5 flex items-end justify-between gap-3">
      <div>
        <h2 className="display text-[1.4rem]">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
      </div>
      {action}
    </header>
    {children}
  </section>
);
