'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
export function PillNav() {
  const reduce = useReducedMotion();
  return <nav aria-label="Navigasi">{[['/jadwal','Jadwal dokter'],['/masuk','Masuk'],['/bantuan','Bantuan']].map(([href,label]) =>
    <motion.span key={href} whileHover={reduce ? undefined : {y:-2}}><Link href={href}>{label}</Link></motion.span>)}</nav>;
}
