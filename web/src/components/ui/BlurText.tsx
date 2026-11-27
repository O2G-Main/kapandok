'use client';
import { motion, useReducedMotion } from 'motion/react';

// React Bits Blur Text, configured for the two-line heading.
export default function BlurText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return <span className="block" aria-label={text}>{text.split(' ').map((word, i) =>
    <motion.span key={i} aria-hidden="true" className="inline-block whitespace-pre" initial={reduced ? false : { opacity: 0, filter: 'blur(6px)', y: 6 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ duration: 0.26, delay: reduced ? 0 : i * 0.035 }}>{word}{' '}</motion.span>)}</span>;
}
