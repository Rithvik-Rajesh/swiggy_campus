import { FoodImage } from '@/components/ui/food-image';
import { PHOTOS } from '@/data/photos';
import { cn } from '@/lib/cn';

export const CRAVINGS = [
  { name: 'Biryani', photo: PHOTOS.dumBiryani }, { name: 'Dosa', photo: PHOTOS.masalaDosa }, { name: 'Pizza', photo: PHOTOS.farmhouse },
  { name: 'Burger', photo: PHOTOS.alooTikki }, { name: 'Rolls', photo: PHOTOS.chickenRoll }, { name: 'Cake', photo: PHOTOS.chocoLava }, { name: 'Kebab', photo: PHOTOS.kebab },
];

export const CravingRail = ({ query, onSelect }: { query: string; onSelect: (query: string) => void }) => (
  <div role="group" aria-label="Popular dishes" className="rail !gap-4 pt-1">
    {CRAVINGS.map(({ name, photo }) => (
      <button key={name} type="button" aria-pressed={query === name} onClick={() => onSelect(query === name ? '' : name)} className="w-17 shrink-0 snap-start text-center transition active:scale-95">
        <FoodImage src={photo} alt="" priority sizes="68px" className={cn('size-17 rounded-full transition-shadow', query === name && 'ring-2 ring-ember ring-offset-2 ring-offset-cream')} />
        <span className={cn('mt-2 block text-[13px]', query === name ? 'font-semibold text-ember-deep' : 'font-medium')}>{name}</span>
      </button>
    ))}
  </div>
);
