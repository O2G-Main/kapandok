'use client';

import * as Sheet from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'motion/react';
import { MessageSquareText, X } from 'lucide-react';
import { Assistant } from './assistant';
import { SessionImpact } from './session-impact';

export function AssistantSheet() {
  const reduced = useReducedMotion();
  return <Sheet.Root>
    <Sheet.Trigger asChild>
      <motion.button whileTap={reduced ? undefined : { scale: 0.94 }}
        whileHover={reduced ? undefined : { scale: 1.05 }}
        className="assistant-trigger" aria-label="Buka asisten petugas"><MessageSquareText /></motion.button>
    </Sheet.Trigger>
    <Sheet.Portal>
      <Sheet.Overlay className="sheet-overlay" />
      <Sheet.Content className="assistant-sheet" aria-describedby={undefined}>
        <header><Sheet.Title>Asisten petugas</Sheet.Title><Sheet.Close aria-label="Tutup asisten"><X /></Sheet.Close></header>
        <div style={{overflowY:"auto"}}><SessionImpact assistant /><Assistant /></div>
      </Sheet.Content>
    </Sheet.Portal>
  </Sheet.Root>;
}
