'use client';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cartLines, linesCount, linesSubtotal } from '@/lib/cart';
import { cn } from '@/lib/cn';
import { plural, rupees } from '@/lib/format';
import { useApp, useRestaurant } from '@/store/app';

/** Floating cart summary on Home and restaurant pages. */
export function CartBar() {
  const path = usePathname();
  const cart = useApp((s) => s.cart);
  const restaurant = useRestaurant(cart.restaurantId);
  const lines = cartLines(restaurant, cart.items);
  const visible = lines.length > 0 && (path === '/' || path.startsWith('/restaurant'));
  return (
    <AnimatePresence>
      {visible && (
        <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
          className={cn('absolute inset-x-4 z-20', path === '/' ? 'bottom-25' : 'bottom-5')}>
          <Link href="/checkout" className="flex h-16 items-center justify-between rounded-[1.4rem] bg-ember px-5 text-white shadow-float">
            <span className="min-w-0"><span className="block font-semibold tabular-nums">{plural(linesCount(lines), 'item')} · {rupees(linesSubtotal(lines))}</span><span className="block truncate text-xs">{restaurant?.name}</span></span>
            <span className="flex shrink-0 items-center gap-2 font-semibold">View cart <ArrowRight className="size-4" /></span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
