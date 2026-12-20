'use client';
import { SlidersHorizontal, X } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import { useConsole } from '@/store/console';
import { DemoControls } from './demo-controls';

/** Presenter tools beside the phone on large screens, or over the app on small ones. */
export function DemoPanel() {
  const { panelOpen, setPanelOpen } = useConsole();
  if (!panelOpen) {
    return <IconButton icon={SlidersHorizontal} label="Open demo controls" onClick={() => setPanelOpen(true)} className="fixed right-6 top-6 hidden md:grid" />;
  }
  return (
    <aside aria-label="Demo controls" className="scrollbar-none fixed inset-0 z-50 overflow-y-auto bg-cream p-6 md:inset-y-6 md:left-auto md:right-6 md:w-88 md:rounded-[2rem] md:shadow-float xl:static xl:h-[min(880px,calc(100dvh-3rem))] xl:shadow-lift">
      <header className="mb-6 flex items-center justify-between"><h2 className="display text-2xl">Demo controls</h2><IconButton icon={X} label="Close demo controls" onClick={() => setPanelOpen(false)} /></header>
      <DemoControls />
    </aside>
  );
}
