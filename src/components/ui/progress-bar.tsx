'use client';
import { motion } from 'motion/react';

export const ProgressBar = ({ value }: { value: number }) => (
  <div className="h-1.5 overflow-hidden rounded-full bg-cream-deep">
    <motion.div className="h-full rounded-full bg-ember" initial={{ width: 0 }} animate={{ width: `${Math.min(100, value * 100)}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
  </div>
);
