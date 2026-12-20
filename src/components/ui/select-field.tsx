import { ChevronDown } from 'lucide-react';

interface Props { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }

export const SelectField = ({ label, value, options, onChange }: Props) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
    <span className="relative block">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-full appearance-none truncate rounded-2xl border border-line bg-cream/50 pl-4 pr-10 text-base font-medium">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
    </span>
  </label>
);
