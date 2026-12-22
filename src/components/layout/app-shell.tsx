'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { DemoPanel } from '@/features/demo/demo-panel';
import { useApp } from '@/store/app';
import { resumeOrders } from '@/store/order-progress';
import { BottomNav, isTabRoot } from './bottom-nav';
import { CartBar } from './cart-bar';
import { Frame } from './frame';
import { StatusBar } from './status-bar';

const Loading = () => (
  <div className="space-y-5 p-5 pt-8"><Skeleton className="h-5 w-40" /><Skeleton className="h-10 w-64" /><Skeleton className="h-13" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div>
);

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    useApp.persist.rehydrate();
    useApp.getState().loadStatus();
    resumeOrders();
    setReady(true);
  }, []);

  return (
    <div className="flex min-h-dvh items-center justify-center gap-10 md:bg-cream-deep md:p-6">
      <Frame>
        <StatusBar />
        {ready ? <><div className="relative min-h-0 flex-1">{children}<CartBar /></div>{isTabRoot(path) && <BottomNav />}</> : <Loading />}
        <Toaster position="top-center" offset={52} mobileOffset={16} toastOptions={{ style: { background: 'var(--color-ink)', color: 'var(--color-ivory)', border: 0, borderRadius: 18, fontFamily: 'var(--font-sans)' }, classNames: { description: '!text-ivory/75', actionButton: '!bg-ember !text-white' } }} />
      </Frame>
      <DemoPanel />
    </div>
  );
}
