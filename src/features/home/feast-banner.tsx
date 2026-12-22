import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { FoodImage } from '@/components/ui/food-image';
import { FEAST } from '@/data/feast';
import { PHOTOS } from '@/data/photos';

export const FeastBanner = () => (
  <Link href="/feast" className="relative block overflow-hidden rounded-[2rem] text-ivory">
    <FoodImage src={PHOTOS.paneerBiryani} alt="" priority sizes="380px" className="aspect-[16/10]" />
    <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
      <div><p className="mb-2 w-fit rounded-full bg-ivory px-2.5 py-1 text-xs font-semibold text-ember-deep">Campus Feast</p><h2 className="display text-[1.6rem]">{FEAST.name}</h2><p className="mt-1.5 text-sm">{FEAST.date}. Vote for the kitchen.</p></div>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ember"><ArrowRight className="size-5" /></span>
    </div>
  </Link>
);
