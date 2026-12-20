import Link from 'next/link';
import { FoodImage } from '@/components/ui/food-image';
import { DEMO_TODAY, ROTA } from '@/data/campus';
import { PARTNERS } from '@/data/restaurants';
import { cn } from '@/lib/cn';

/** Which partner stays open late on each night of the week, starting from tonight. */
export function RotaRail() {
  const start = ROTA.findIndex((r) => r.day === DEMO_TODAY);
  const week = [...ROTA.slice(start), ...ROTA.slice(0, start)];
  return (
    <div className="rail">
      {week.map(({ day, restaurantId, serves }, i) => {
        const restaurant = PARTNERS.find((r) => r.id === restaurantId)!;
        return (
          <Link key={day} href={`/restaurant/${restaurantId}`} className={cn('flex w-60 shrink-0 snap-start items-center gap-3.5 rounded-3xl p-2.5 pr-4', i === 0 ? 'bg-ink text-ivory' : 'bg-ivory')}>
            <FoodImage src={restaurant.photo} alt="" sizes="72px" className="size-18 shrink-0 rounded-2xl" />
            <div className="min-w-0"><p className="text-sm opacity-75">{i === 0 ? 'Tonight' : day}</p><p className="truncate font-semibold">{restaurant.name}</p><p className="text-sm opacity-75">{serves}</p></div>
          </Link>
        );
      })}
    </div>
  );
}
