'use client';
import { CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Card, Muted } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { FoodImage } from '@/components/ui/food-image';
import { Section } from '@/components/ui/section';
import { Segmented } from '@/components/ui/segmented';
import { SelectField } from '@/components/ui/select-field';
import { HANDOFF_RULES, MEALS } from '@/data/campus';
import { NEARBY_PARTNERS, PARTNERS } from '@/data/restaurants';
import { plural, rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import { demandKey } from '@/store/slices/schedule';
import type { MealName } from '@/types';

const MEAL_NAMES = Object.keys(MEALS) as MealName[];

export function ScheduleScreen() {
  const { scheduled, demand, scheduleMeal, cancelMeal, clock } = useApp();
  const [form, setForm] = useState<{ meal: MealName; restaurantId: string; itemId: string; slot: string }>(() => {
    const meal: MealName = clock === 'night' ? 'Lunch' : 'Breakfast';
    return { meal, restaurantId: 'r2', itemId: 'r2:0', slot: MEALS[meal].slots[0] };
  });
  const restaurant = NEARBY_PARTNERS.find((r) => r.id === form.restaurantId)!;
  const item = restaurant.menu.find((i) => i.id === form.itemId) ?? restaurant.menu[0];
  const { cutoff, closedAtNight, slots } = MEALS[form.meal];
  const closed = clock === 'night' && closedAtNight;
  const booked = demand[demandKey(form)] ?? 0;

  const submit = () => {
    scheduleMeal({ meal: form.meal, slot: form.slot, restaurantId: restaurant.id, restaurantName: restaurant.name, itemName: item.name, photo: item.photo });
    toast.success(`${form.meal} booked for ${form.slot}`);
  };

  return (
    <Screen title="Tomorrow, sorted." description="Book meals now and collect them at the gate." className="space-y-7">
      <Segmented label="Meal" value={form.meal} onChange={(meal) => setForm({ ...form, meal, slot: MEALS[meal].slots[0] })} options={MEAL_NAMES.map((m) => ({ value: m, label: m }))} />
      <Card className="space-y-5">
        <FoodImage src={item.photo ?? restaurant.photo} alt="" sizes="340px" className="aspect-[16/9] rounded-2xl" />
        <SelectField label="Kitchen" value={restaurant.id} onChange={(id) => setForm({ ...form, restaurantId: id, itemId: `${id}:0` })} options={NEARBY_PARTNERS.map((r) => ({ value: r.id, label: r.name }))} />
        <SelectField label="Dish" value={item.id} onChange={(itemId) => setForm({ ...form, itemId })} options={restaurant.menu.map((i) => ({ value: i.id, label: `${i.name}, ${rupees(i.price)}` }))} />
        <div><p className="mb-2 text-sm font-medium text-ink-soft">Collect at</p><div className="flex flex-wrap gap-2">{slots.map((s) => <Chip key={s} selected={s === form.slot} onClick={() => setForm({ ...form, slot: s })}>{s}</Chip>)}</div></div>
        <Muted>{HANDOFF_RULES[clock].points[0]}. {booked > 0 ? `${plural(booked, 'student')} booked this slot.` : !closed && 'Be the first to book this slot.'} {closed ? `Orders closed at ${cutoff}.` : `Order by ${cutoff}.`}</Muted>
        <Button size="lg" block disabled={closed} onClick={submit}>{closed ? `${form.meal} orders are closed` : `Book ${form.meal.toLowerCase()} · ${rupees(item.price)}`}</Button>
      </Card>
      <Section title="Your bookings">
        {!scheduled.length && <EmptyState icon={CalendarClock} title="Nothing booked yet">Choose a meal above to start.</EmptyState>}
        <ul className="space-y-3">
          {scheduled.map((m) => (
            <li key={m.id} className="flex items-center gap-4 rounded-3xl bg-ivory p-3 shadow-lift">
              <FoodImage src={m.photo} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{m.itemName}</p><p className="text-sm text-ink-soft">{m.meal}, {m.slot}</p></div>
              <Button variant="quiet" size="sm" onClick={() => cancelMeal(m.id)}>Cancel</Button>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="What kitchens see" description="Expected portions before cut-off, so they can prep and batch.">
        <Card><ul className="space-y-3 text-[15px]">
          {Object.entries(demand).filter(([, n]) => n > 0).map(([key, n]) => {
            const [id, meal, slot] = key.split('|');
            return <li key={key} className="flex justify-between gap-4"><span>{PARTNERS.find((r) => r.id === id)?.name}<span className="block text-sm text-ink-soft">{meal}, {slot}</span></span><span className="font-semibold tabular-nums">{n}</span></li>;
          })}
        </ul></Card>
      </Section>
    </Screen>
  );
}
