import type { ReactNode } from 'react';

/** Full screen on phones; a device frame on larger screens. The transform keeps fixed toasts inside it. */
export const Frame = ({ children }: { children: ReactNode }) => (
  <div className="relative isolate flex h-dvh w-full transform-gpu flex-col overflow-hidden bg-cream md:h-[min(880px,calc(100dvh-3rem))] md:w-[412px] md:shrink-0 md:rounded-[3rem] md:shadow-[0_0_0_10px_#1d120c,0_40px_80px_-20px_rgb(43_26_18/0.55)]">
    {children}
  </div>
);
