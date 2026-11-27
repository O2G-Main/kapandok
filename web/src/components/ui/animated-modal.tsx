'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'motion/react';

// Aceternity Animated Modal spring and perspective, with Radix focus containment.
export function AnimatedModal({ open, onOpenChange, title, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="sheet-overlay" />
      <Dialog.Content asChild aria-describedby={undefined}>
        <motion.section className="dialog session-modal" initial={reduced ? false : { opacity: 0, scale: 0.8, rotateX: 10, y: 40 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 15 }}>
          <Dialog.Title>{title}</Dialog.Title>{children}
        </motion.section>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
