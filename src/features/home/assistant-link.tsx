import { ChevronRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export const AssistantLink = () => (
  <Link href="/assistant" className="mt-3 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-ivory shadow-lift transition active:scale-[0.99]">
    <Sparkles className="size-5 shrink-0 text-ember-wash" strokeWidth={1.75} />
    <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">Order assistant</span><span className="block truncate text-sm text-ivory/75">“Dinner for 4 under ₹800, one veg”</span></span>
    <ChevronRight className="size-5 shrink-0 text-ivory/75" strokeWidth={1.75} />
  </Link>
);
