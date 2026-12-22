'use client';
import { Search, X } from 'lucide-react';
import { useState } from 'react';

/** Searches on submit, not per keystroke, because Swiggy limits how often we can ask. */
export function SearchBar({ query, onSearch }: { query: string; onSearch: (query: string) => void }) {
  const [text, setText] = useState(query);
  const clear = () => { setText(''); onSearch(''); };
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); onSearch(text.trim()); }} className="flex h-13 items-center rounded-2xl border border-line/70 bg-ivory pr-1.5 shadow-lift focus-within:border-ember">
      <button type="submit" aria-label="Search" className="grid h-full w-12 shrink-0 place-items-center text-ember"><Search className="size-5" strokeWidth={2} /></button>
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Search dishes or restaurants" placeholder="Search for dosa, biryani, rolls…" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft" />
      {text && <button type="button" aria-label="Clear search" onClick={clear} className="grid size-10 place-items-center text-ink-soft"><X className="size-4" /></button>}
    </form>
  );
}
