import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

export const Rating = ({ value, count, className }: { value: number; count?: string; className?: string }) =>
  value > 0 ? (
    <span className={cn('inline-flex items-center gap-1 font-semibold', className)}>
      <Star aria-label="Rated" className="size-3.5 fill-ember text-ember" />{value.toFixed(1)}
      {count && <span className="font-normal opacity-70">({count})</span>}
    </span>
  ) : <span className={className}>New</span>;
