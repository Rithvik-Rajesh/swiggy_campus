'use client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Segmented } from '@/components/ui/segmented';
import { HANDOFF_RULES } from '@/data/campus';
import { resetDemo, useApp } from '@/store/app';
import { useConsole } from '@/store/console';

const TONE = { live: 'leaf', mock: 'neutral', campus: 'ember' } as const;

/** Demo clock, Swiggy connection and the log of every tool call. */
export function DemoControls() {
  const { clock, setClock, status, loadStatus, listings, closeListing } = useApp();
  const openAuctions = listings.filter((l) => !l.closed);
  const logs = useConsole((s) => s.logs);
  const disconnect = async () => { await fetch('/auth/logout', { method: 'POST' }); await loadStatus(); };
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-soft">Campus kitchens, students, reps and feast bids are simulated. Live entries below come from Swiggy.</p>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Campus time</h3>
        <Segmented label="Campus time" value={clock} onChange={setClock} options={[{ value: 'evening', label: HANDOFF_RULES.evening.time }, { value: 'night', label: HANDOFF_RULES.night.time }]} />
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Bid Board</h3>
        <Button variant="outline" size="sm" disabled={!openAuctions.length} onClick={() => openAuctions.forEach((l) => closeListing(l.id))}>End open auctions</Button>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Swiggy account</h3>
        <p className="mb-3 text-sm text-ink-soft">
          {status?.connected ? `Connected. ${status.realOrders ? 'Real orders are ON.' : 'Orders are dry runs, so nothing is charged.'}` : 'Not connected. Only campus partners are shown.'}
        </p>
        {status?.connected
          ? <Button variant="outline" size="sm" onClick={disconnect}>Disconnect</Button>
          : <a href="/auth/login" className="inline-flex h-11 items-center rounded-2xl bg-ember px-5 text-sm font-semibold text-white">Connect Swiggy</a>}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Activity</h3>
        <ul className="space-y-2">
          {logs.map((l) => (
            <li key={l.id} className="rounded-2xl bg-ivory p-3 text-xs">
              <div className="flex items-center justify-between gap-2"><span className="truncate font-semibold">{l.tool}</span><Badge tone={l.state === 'error' ? 'wine' : TONE[l.mode]}>{l.mode}</Badge></div>
              <p className="mt-1 truncate text-ink-soft">{JSON.stringify(l.args)}</p>
              <p className={l.state === 'error' ? 'mt-1 text-wine' : 'mt-1 text-leaf'}>{l.state === 'pending' ? 'Waiting…' : l.output}</p>
            </li>
          ))}
          {!logs.length && <li className="text-sm text-ink-soft">Tool calls appear here as you use the app.</li>}
        </ul>
      </div>
      <Button variant="outline" size="sm" onClick={resetDemo}>Reset demo</Button>
    </div>
  );
}
