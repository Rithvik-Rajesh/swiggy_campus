'use client';
import { ArrowUp, Check, LoaderCircle, Sparkles, TriangleAlert, Unplug } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { useApp } from '@/store/app';
import { SuggestionCard } from './suggestion-card';
import { useAssistant, type Exchange, type Step } from './use-assistant';

const IDEAS = ['Dinner for 4 under ₹800, one veg', 'Something light under ₹200', 'South Indian for 2, all veg'];

const StepRow = ({ step }: { step: Step }) => {
  const Icon = step.state === 'running' ? LoaderCircle : step.state === 'ok' ? Check : TriangleAlert;
  return (
    <li className="flex items-start gap-2.5 text-sm">
      <Icon className={`mt-0.5 size-4 shrink-0 ${step.state === 'running' ? 'animate-spin text-ember' : step.state === 'ok' ? 'text-leaf' : 'text-wine'}`} strokeWidth={2.25} />
      <span className="min-w-0"><span className="block">{step.label}{step.output && <span className="text-ink-soft"> · {step.output}</span>}</span><span className="block font-mono text-xs text-ink-soft">Swiggy MCP · {step.tool}</span></span>
    </li>
  );
};

function Answer({ exchange, working }: { exchange: Exchange; working: boolean }) {
  const { question, steps, suggestion, reply, error } = exchange;
  const thinking = working && !steps.some((s) => s.state === 'running');
  return (
    <article className="space-y-4">
      <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-ink px-4 py-3 text-[15px] text-ivory">{question}</p>
      {(steps.length > 0 || thinking) && (
        <ul className="space-y-3 rounded-3xl border border-line/70 p-4">
          {steps.map((s) => <StepRow key={s.id} step={s} />)}
          {thinking && <li className="flex items-center gap-2.5 text-sm text-ink-soft"><Sparkles className="size-4 animate-pulse text-ember" />{steps.length ? 'Comparing dishes and prices…' : 'Working out what you need…'}</li>}
        </ul>
      )}
      {reply && <p className="text-[15px] leading-relaxed">{reply}</p>}
      {suggestion && <SuggestionCard suggestion={suggestion} />}
      {error && <p role="alert" className="flex gap-2.5 rounded-2xl bg-ivory p-4 text-[15px]"><TriangleAlert className="mt-0.5 size-4.5 shrink-0 text-wine" />{error}</p>}
    </article>
  );
}

export function AssistantScreen() {
  const connected = useApp((s) => s.status?.connected);
  const { exchanges, busy, ask } = useAssistant();
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const last = exchanges[exchanges.length - 1];

  useEffect(() => {
    if (last) end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [last]);

  const send = (question: string) => {
    if (!question.trim() || busy) return;
    setText('');
    ask(question.trim());
  };

  return (
    <Screen title="Order assistant" description="Tell it who’s eating and your budget." backHref="/"
      footer={connected === false ? undefined : (
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 rounded-2xl border border-line bg-cream p-1.5 pl-4 focus-within:border-ember">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label="What would you like to eat?" placeholder={exchanges.length ? 'Ask for a change…' : 'Dinner for 4 under ₹800…'} enterKeyHint="send" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft" />
          <button type="submit" aria-label="Send" disabled={busy || !text.trim()} className="grid size-11 shrink-0 place-items-center rounded-xl bg-ember text-white transition active:scale-95 disabled:opacity-45"><ArrowUp className="size-5" strokeWidth={2.25} /></button>
        </form>
      )}>
      {connected === false && <EmptyState icon={Unplug} title="Connect Swiggy first">The assistant reads real menus near you. Connect an account in More → Demo controls.</EmptyState>}
      {connected !== false && !exchanges.length && (
        <section className="pt-6 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-ember-wash text-ember-deep"><Sparkles className="size-7" strokeWidth={1.75} /></span>
          <h2 className="display mt-5 text-2xl">What are you feeding?</h2>
          <p className="mx-auto mt-2 max-w-72 text-[15px] text-ink-soft">It searches Swiggy, reads the menus and builds a cart that fits. You always check it before ordering.</p>
          <div className="mt-7 space-y-2.5">
            {IDEAS.map((idea) => <button key={idea} type="button" onClick={() => send(idea)} className="block w-full rounded-2xl bg-ivory px-4 py-3.5 text-left text-[15px] font-medium shadow-lift transition active:scale-[0.98]">{idea}</button>)}
          </div>
        </section>
      )}
      <div aria-live="polite" className="space-y-8">{exchanges.map((e) => <Answer key={e.id} exchange={e} working={busy && e === last} />)}</div>
      <div ref={end} />
    </Screen>
  );
}
