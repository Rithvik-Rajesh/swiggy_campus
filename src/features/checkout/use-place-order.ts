'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useApp } from '@/store/app';
import { runOrder } from '@/store/order-progress';
import type { NewOrder } from '@/store/slices/ordering';

/** Places an order once, then opens tracking. `onPlaced` runs only if it succeeded. */
export function usePlaceOrder() {
  const router = useRouter();
  const placeOrder = useApp((s) => s.placeOrder);
  const busy = useRef(false);
  const [placing, setPlacing] = useState(false);

  const place = async (order: NewOrder, onPlaced?: () => void) => {
    if (busy.current) return;
    busy.current = true;
    setPlacing(true);
    try {
      const id = await placeOrder(order);
      router.push(`/orders/${id}`);
      onPlaced?.();
      runOrder(id);
    } catch (e) {
      toast.error('Your order was not placed', { description: (e as Error).message });
    } finally {
      busy.current = false;
      setPlacing(false);
    }
  };
  return { place, placing };
}
