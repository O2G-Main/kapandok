'use client';
import { motion, useReducedMotion } from 'motion/react';

// React Bits Blur Text, configured for the two-line heading.
export default function BlurText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return <span className="block overflow-hidden" aria-label={text}>{text.split(' ').map((word, i) =>
    <motion.span key={i} aria-hidden="true" className="inline-block whitespace-pre" initial={reduced ? false : { opacity: 0, rotate: 3, y: '118%' }}
      animate={{ opacity: 1, rotate: 0, y: '0%' }} transition={{ duration: reduced ? 0 : 1.15, ease: [0.16, 1, 0.3, 1], delay: reduced ? 0 : i * 0.055 }}>{word}{' '}</motion.span>)}</span>;
}
