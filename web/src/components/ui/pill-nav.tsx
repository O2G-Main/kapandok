"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

export function PillNav({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  const reduced = useReducedMotion();
  return (
    <nav aria-label="Navigasi utama">
      {items.map(([label, href]) => (
        <motion.span key={href} whileHover={reduced ? undefined : { y: -2 }}>
          <Link href={href}>{label}</Link>
        </motion.span>
      ))}
    </nav>
  );
}
