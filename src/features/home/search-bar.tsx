'use client';
import { Search, X } from 'lucide-react';
import { useState } from 'react';

/** Searches on submit, not per keystroke, because Swiggy limits how often we can ask. */
export function SearchBar({ onSearch }: { onSearch: (query: string) => void }) {
  const [text, setText] = useState('');
  const clear = () => { setText(''); onSearch(''); };
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); onSearch(text.trim()); }} className="flex h-14 items-center gap-2 rounded-2xl bg-ivory pl-5 pr-1.5 shadow-lift focus-within:outline-2 focus-within:outline-ember-deep">
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Search dishes or restaurants" placeholder="Search dishes or restaurants" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft" />
      {text && <button type="button" aria-label="Clear search" onClick={clear} className="grid size-9 place-items-center text-ink-soft"><X className="size-4" /></button>}
      <button type="submit" aria-label="Search" className="grid size-11 place-items-center rounded-xl bg-ember text-white"><Search className="size-5" strokeWidth={1.9} /></button>
    </form>
  );
}
