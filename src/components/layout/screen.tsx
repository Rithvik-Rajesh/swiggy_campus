import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface Props {
  title?: string; description?: string; backHref?: string;
  /** Full-bleed content above the padded body, such as a photo. */
  hero?: ReactNode;
  /** Pinned to the bottom, usually the main action. */
  footer?: ReactNode;
  children: ReactNode; className?: string;
}

export const BackLink = ({ href, className }: { href: string; className?: string }) => (
  <Link href={href} aria-label="Back" className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-ivory shadow-lift transition active:scale-95', className)}>
    <ArrowLeft className="size-5" strokeWidth={1.75} />
  </Link>
);

/** Scrolling page body. Every screen uses this. */
export const Screen = ({ title, description, backHref, hero, footer, children, className }: Props) => (
  <div className="flex h-full flex-col">
    <main className="scrollbar-none min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
      {hero}
      {title && (
        <header className="px-5 pb-5 pt-7">
          {backHref && <BackLink href={backHref} className="mb-5" />}
          <h1 className="display text-[2.1rem]">{title}</h1>
          {description && <p className="mt-2 text-[15px] text-ink-soft">{description}</p>}
        </header>
      )}
      <div className={cn('space-y-5 px-5', footer ? 'pb-8' : 'pb-32', className)}>{children}</div>
    </main>
    {footer && <div className="border-t border-line bg-ivory px-5 pb-6 pt-4">{footer}</div>}
  </div>
);
