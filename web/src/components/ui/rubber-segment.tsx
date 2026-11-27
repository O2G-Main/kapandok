'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import './rubber-segment.css';

type Item = { value: string; label: ReactNode; icon?: ReactNode };

export function RubberSegment({ items, value, onChange, 'aria-label': label }: {
  items: Item[];
  value: string;
  onChange: (value: string, index: number) => void;
  'aria-label': string;
}) {
  const active = Math.max(0, items.findIndex(item => item.value === value));
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ id: number; start: number; width: number; last: number; time: number; velocity: number } | null>(null);
  const suppressClick = useRef(false);
  const [position, setPosition] = useState<number | null>(null);
  const [stretch, setStretch] = useState<{ from: number; to: number } | null>(null);

  function select(index: number, elastic = true) {
    if (index === active || !items[index]) return;
    setStretch(elastic ? { from: active, to: index } : null);
    onChange(items[index].value, index);
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const offset = offsets[event.key];
    if (offset === undefined && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : (active + offset + items.length) % items.length;
    select(index, false);
    buttons.current[index]?.focus();
  }

  if (!items.length) return null;

  const slot = 100 / items.length;
  const elastic = !reduced && position === null && stretch?.to === active ? stretch : null;
  const left = position ?? active;
  return <div className="rubber-segment" role="radiogroup" aria-label={label}
    onPointerMove={event => {
      const gesture = drag.current;
      if (!gesture || gesture.id !== event.pointerId) return;
      const delta = event.clientX - gesture.start;
      if (position === null && Math.abs(delta) < 4) return;
      if (event.timeStamp > gesture.time) {
        gesture.velocity = (event.clientX - gesture.last) / (event.timeStamp - gesture.time);
      }
      gesture.last = event.clientX;
      gesture.time = event.timeStamp;
      suppressClick.current = true;
      setPosition(Math.max(0, Math.min(items.length - 1, active + delta / gesture.width)));
    }}
    onPointerUp={event => {
      const gesture = drag.current;
      if (!gesture || gesture.id !== event.pointerId) return;
      drag.current = null;
      if (suppressClick.current) {
        const velocity = event.timeStamp - gesture.time < 90 ? gesture.velocity : 0;
        const projected = active + (event.clientX - gesture.start + Math.max(-1, Math.min(1, velocity)) * 75) / gesture.width;
        select(Math.max(0, Math.min(items.length - 1, Math.round(projected))));
      }
      setPosition(null);
    }}
    onLostPointerCapture={() => { drag.current = null; setPosition(null); }}
    onPointerCancel={() => { drag.current = null; setPosition(null); }}>
    <div className="rubber-segment__track" aria-hidden="true">
      <motion.span className="rubber-segment__thumb" initial={false}
        animate={{
          left: elastic ? [`${elastic.from * slot}%`, `${Math.min(elastic.from, active) * slot}%`, `${active * slot}%`] : `${left * slot}%`,
          width: elastic ? [`${slot}%`, `${(Math.abs(elastic.from - active) + 1) * slot}%`, `${slot}%`] : `${slot}%`,
        }}
        transition={reduced || position !== null ? { duration: 0 } : { duration: elastic ? .38 : .2, ease: 'easeOut' }} />
    </div>
    {items.map((item, index) => <button key={item.value} ref={node => { buttons.current[index] = node; }}
      type="button" role="radio" aria-checked={index === active} tabIndex={index === active ? 0 : -1}
      onKeyDown={keyDown}
      onPointerDown={event => {
        suppressClick.current = false;
        if (index !== active || event.button !== 0 || drag.current) return;
        const width = event.currentTarget.getBoundingClientRect().width;
        if (!width) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, start: event.clientX, width, last: event.clientX, time: event.timeStamp, velocity: 0 };
      }}
      onClick={event => {
        if (event.detail === 0 || !suppressClick.current) select(index);
        suppressClick.current = false;
      }}>
      {item.icon}{item.label}
    </button>)}
  </div>;
}
