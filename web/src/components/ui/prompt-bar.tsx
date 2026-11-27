'use client';

import { Plus } from 'lucide-react';
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './prompt-bar.css';

const arrow = [12, 4.5, 18.5, 11, 14.25, 11, 14.25, 19.5, 9.75, 19.5, 9.75, 11, 5.5, 11];
const square = [12, 6, 18, 6, 18, 12, 18, 18, 6, 18, 6, 12, 6, 6];

function glyphPath(progress: number) {
  const points = arrow.map((point, index) => point + (square[index] - point) * progress);
  return 'M' + points.join(' ') + 'Z';
}

export function PromptBar({ commands, busy, onSend, onStop }: {
  commands: { label: string; prompt: string }[];
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [menu, setMenu] = useState(false);
  const root = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const glyph = useRef<SVGPathElement>(null);
  const menuId = useId();
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);

  useMotionValueEvent(progress, 'change', value => {
    glyph.current?.setAttribute('d', glyphPath(value));
    const pinch = reduced ? 0 : Math.sin(value * Math.PI) * 0.12;
    glyph.current?.style.setProperty('transform', `rotate(${(busy ? 1 : -1) * 8 * pinch / 0.12}deg) scale(${1 - pinch}, ${1 / (1 - pinch)})`);
  });

  useEffect(() => {
    const animation = animate(progress, busy ? 1 : 0, {
      duration: reduced ? 0 : 0.24,
      ease: [0.77, 0, 0.175, 1],
    });
    return () => animation.stop();
  }, [progress, busy, reduced]);

  useLayoutEffect(() => {
    const field = input.current;
    if (!field) return;
    field.style.height = '0px';
    field.style.height = `${Math.min(field.scrollHeight, 110)}px`;
    field.style.overflowY = field.scrollHeight > 110 ? 'auto' : 'hidden';
  }, [draft]);

  function send() {
    if (!draft.trim() || busy) return;
    onSend(draft.trim());
    setDraft('');
    setMenu(false);
    input.current?.focus();
  }

  return (
    <form ref={root} className="prompt-bar" onSubmit={event => {
      event.preventDefault();
      send();
    }} onBlur={event => {
      if (!root.current?.contains(event.relatedTarget)) setMenu(false);
    }} onKeyDown={event => {
      if (event.key === 'Escape' && menu) {
        setMenu(false);
        input.current?.focus();
      }
    }}>
      {menu && <div id={menuId} className="prompt-bar__menu" role="group" aria-label="Contoh permintaan">
        {commands.map(command => <button type="button" key={command.label} onClick={() => {
          setDraft(command.prompt);
          setMenu(false);
          input.current?.focus();
        }}>{command.label}</button>)}
      </div>}
      <textarea ref={input} rows={1} aria-label="Permintaan untuk asisten"
        placeholder="Tanya tentang antrean atau jadwal ulang"
        value={draft} onChange={event => setDraft(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
          }
        }} />
      <div className="prompt-bar__bar">
        <button type="button" className="prompt-bar__tool" aria-label="Contoh permintaan"
          aria-expanded={menu} aria-controls={menu ? menuId : undefined}
          onClick={() => setMenu(open => !open)}><Plus size={16} aria-hidden="true" /></button>
        <button type="button" className="prompt-bar__send"
          disabled={!busy && !draft.trim()} aria-label={busy ? 'Hentikan respons' : 'Kirim'}
          onClick={busy ? onStop : send}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor"
            strokeWidth="2" strokeLinejoin="round"><path ref={glyph} d={glyphPath(0)} /></svg>
        </button>
      </div>
    </form>
  );
}
