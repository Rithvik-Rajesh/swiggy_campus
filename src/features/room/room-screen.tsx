'use client';
import { Sparkles, UtensilsCrossed } from 'lucide-react';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, Muted } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { Section } from '@/components/ui/section';
import { Segmented } from '@/components/ui/segmented';
import { HANDOFF_RULES } from '@/data/campus';
import { NEARBY_PARTNERS } from '@/data/restaurants';
import { BillSummary } from '@/features/checkout/bill-summary';
import { usePlaceOrder } from '@/features/checkout/use-place-order';
import { MenuItemRow } from '@/features/restaurant/menu-item-row';
import { cartLines, linesCount, linesSubtotal } from '@/lib/cart';
import { calculateBill } from '@/lib/fees';
import { rupees } from '@/lib/format';
import { useApp, useRestaurant } from '@/store/app';
import { log } from '@/store/console';
import type { Quantities } from '@/types';
import { MemberPicker } from './member-picker';
import { RestaurantPicker } from './restaurant-picker';

const COMBO_MIN = 4;
const COMBO_RATE = 0.12;
const mergePicks = (picks: Quantities[]) => picks.reduce<Quantities>((all, p) => {
  Object.entries(p).forEach(([id, n]) => { all[id] = (all[id] ?? 0) + n; });
  return all;
}, {});

export function RoomScreen() {
  const { room, updateRoom, chooseRoomRestaurant, changePick, applyCombo, clearPicks, clock, pass, passLeft, track } = useApp();
  const chosen = useRestaurant(room.restaurantId);
  const restaurant = chosen?.open[clock] ? chosen : undefined;
  const { place, placing } = usePlaceOrder();
  const lines = cartLines(restaurant, mergePicks(room.picks));
  const count = linesCount(lines);
  const subtotal = linesSubtotal(lines);
  const discount = room.comboApplied && count >= COMBO_MIN ? Math.round(subtotal * COMBO_RATE) : 0;
  const point = HANDOFF_RULES[clock].points[0];
  const bill = calculateBill({ point, subtotal: subtotal - discount, clock, pass, passLeft });
  const fees = bill.delivery + bill.handoff;

  const submit = () => {
    if (!restaurant) return;
    log('campus', 'campus.food_room.consolidate', { room: room.name, members: room.members.length, split: room.payment }, `${lines.length} lines into 1 cart`);
    place({ restaurant, lines, source: 'room', point, total: bill.total, saved: bill.saved + discount }, () => { track({ rooms: 1 }); clearPicks(); });
  };

  return (
    <Screen title="Order as a room" description={`${room.name}. Everyone picks, one delivery fee.`} className="space-y-7"
      footer={count > 0 ? <Button size="lg" block disabled={placing} onClick={submit}>{placing ? 'Placing order…' : `Order for the room · ${rupees(bill.total)}`}</Button> : undefined}>
      <Section title="Who’s choosing?"><MemberPicker members={room.members} picks={room.picks} selected={room.acting} onSelect={(acting) => updateRoom({ acting })} /></Section>
      <Section title="Pick one kitchen"><RestaurantPicker restaurants={NEARBY_PARTNERS.filter((r) => r.open[clock])} selected={room.restaurantId} onSelect={chooseRoomRestaurant} /></Section>
      {!restaurant && <EmptyState icon={UtensilsCrossed} title="Choose a kitchen to begin">Then tap each roommate to add their dishes.</EmptyState>}
      {restaurant && (
        <Section title={`${room.acting === 0 ? 'Your' : `${room.members[room.acting]}’s`} picks`} description={restaurant.name}>
          <Card className="py-1.5"><ul>{restaurant.menu.map((i) => <MenuItemRow key={i.id} size="sm" item={i} quantity={room.picks[room.acting][i.id] ?? 0} onChange={(d) => changePick(i.id, d)} />)}</ul></Card>
        </Section>
      )}
      {count >= COMBO_MIN && (
        <section className="rounded-3xl bg-ember-wash p-5">
          <Sparkles className="size-6 text-ember" strokeWidth={1.5} />
          <CardTitle className="mt-2.5">12% off for {room.name}</CardTitle>
          <Muted className="mb-4 mt-1">{restaurant?.name} gives this to rooms ordering {COMBO_MIN} or more items.</Muted>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" disabled={room.comboApplied} onClick={applyCombo}>{room.comboApplied ? 'Applied' : 'Apply offer'}</Button>
            <Chip selected={room.insightsAllowed} onClick={() => updateRoom({ insightsAllowed: !room.insightsAllowed })} className="h-9">Share room preferences: {room.insightsAllowed ? 'on' : 'off'}</Chip>
          </div>
        </section>
      )}
      {count > 0 && (
        <Section title="Settle up">
          <div className="space-y-4">
            <Segmented label="Payment" value={room.payment} onChange={(payment) => updateRoom({ payment })} options={[{ value: 'split', label: 'Split by person' }, { value: 'one', label: 'One person pays' }]} />
            {room.payment === 'split' && (
              <Card>
                <ul className="space-y-2.5 text-[15px]">
                  {room.members.map((m, i) => {
                    const share = linesSubtotal(cartLines(restaurant, room.picks[i]));
                    const owed = share * (1 - (subtotal ? discount / subtotal : 0)) + fees / room.members.length;
                    return <li key={m} className="flex justify-between"><span>{m}</span><span className="font-semibold tabular-nums">{rupees(owed)}</span></li>;
                  })}
                </ul>
                <Muted className="mt-3 border-t border-line pt-3">Fees of {rupees(fees)} are split equally.</Muted>
              </Card>
            )}
            <BillSummary bill={bill} discount={discount} />
          </div>
        </Section>
      )}
    </Screen>
  );
}
