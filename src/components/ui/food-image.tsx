'use client';
import { UtensilsCrossed } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';

interface Props { src?: string; alt: string; sizes: string; priority?: boolean; className?: string }

/** Fills its box with a food photo; falls back to a quiet placeholder if there is none or it fails to load. */
export function FoodImage({ src, alt, sizes, priority, className }: Props) {
  const [failed, setFailed] = useState<string>();
  const [loaded, setLoaded] = useState<string>();
  return (
    <div className={cn('relative overflow-hidden bg-cream-deep', className)}>
      {src && failed !== src
        ? <Image src={src} alt={alt} fill sizes={sizes} loading={priority ? 'eager' : 'lazy'} onLoad={() => setLoaded(src)} onError={() => setFailed(src)} className={cn('object-cover transition-opacity duration-500', loaded !== src && 'opacity-0')} />
        : <div className="grid size-full place-items-center text-ink-soft/50"><UtensilsCrossed className="size-1/4 max-h-10" strokeWidth={1.25} /></div>}
    </div>
  );
}
