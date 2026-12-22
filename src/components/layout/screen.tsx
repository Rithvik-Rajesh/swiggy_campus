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

/** Scrolling page body. Every screen uses this. Sub-pages get a pinned bar with a back button. */
export const Screen = ({ title, description, backHref, hero, footer, children, className }: Props) => (
  <div className="flex h-full flex-col">
    <main className="scrollbar-none min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
      {hero}
      {title && (backHref ? (
        <header className="sticky top-0 z-20 flex items-center gap-3.5 bg-cream/95 px-5 py-3 backdrop-blur">
          <BackLink href={backHref} />
          <div className="min-w-0"><h1 className="display truncate text-[1.45rem]">{title}</h1>{description && <p className="mt-0.5 text-sm leading-snug text-ink-soft">{description}</p>}</div>
        </header>
      ) : (
        <header className="px-5 pb-5 pt-6 md:pt-4">
          <h1 className="display text-[2.1rem]">{title}</h1>
          {description && <p className="mt-1.5 text-[15px] text-ink-soft">{description}</p>}
        </header>
      ))}
      <div className={cn('animate-enter space-y-5 px-5 pb-8', backHref && title && 'pt-3', className)}>{children}</div>
    </main>
    {footer && <div className="border-t border-line/70 bg-ivory px-5 pb-5 pt-4">{footer}</div>}
  </div>
);

/** Main action that stays in view at the bottom of a scrolling screen. */
export const StickyAction = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-0 z-10 -mx-5 !-mb-8 bg-linear-to-t from-cream from-70% to-transparent px-5 pb-4 pt-6">{children}</div>
);
