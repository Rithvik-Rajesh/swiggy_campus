import { Card } from '@/components/ui/card';
import type { Bill } from '@/lib/fees';
import { rupees } from '@/lib/format';

const Row = ({ label, value }: { label: string; value: string }) => <div className="flex justify-between gap-4"><dt className="text-ink-soft">{label}</dt><dd className="font-medium tabular-nums">{value}</dd></div>;

export const BillSummary = ({ bill, discount = 0 }: { bill: Bill; discount?: number }) => (
  <Card>
    <h2 className="display mb-4 text-xl">Bill details</h2>
    <dl className="space-y-2.5 text-[15px]">
      <Row label="Items" value={rupees(bill.subtotal + discount)} />
      {discount > 0 && <Row label="Group combo, 12% off" value={`−${rupees(discount)}`} />}
      <Row label="Delivery" value={rupees(bill.delivery)} />
      {(bill.handoff > 0 || bill.passNote) && <Row label="Campus rep hand-off" value={bill.handoff ? rupees(bill.handoff) : 'Free'} />}
      {bill.passNote && <p className="text-sm font-medium text-leaf">{bill.passNote}</p>}
      <div className="flex items-baseline justify-between border-t border-line pt-3.5"><dt className="font-semibold">To pay</dt><dd className="display text-2xl tabular-nums">{rupees(bill.total)}</dd></div>
    </dl>
  </Card>
);
