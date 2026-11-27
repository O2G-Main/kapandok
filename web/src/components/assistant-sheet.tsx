'use client';
import { motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { MessageSquareText, X } from 'lucide-react';
import { Assistant } from './assistant';

export function AssistantSheet() {
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  return <><motion.button whileTap={reduced ? undefined : {scale:0.94}} whileHover={reduced ? undefined : {scale:1.05}} className="assistant-trigger" aria-label="Buka asisten petugas" onClick={() => dialog.current?.showModal()}><MessageSquareText /></motion.button>
    <dialog ref={dialog} className="assistant-sheet" aria-label="Asisten petugas">
      <header><h2>Asisten petugas</h2><button aria-label="Tutup asisten" onClick={() => dialog.current?.close()}><X /></button></header>
      <Assistant />
    </dialog></>;
}
