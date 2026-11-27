'use client';

import { ChevronDown, Check } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

type Option = { value: string; label: string; tag?: string };

export function GlideSelect({ options, value, defaultValue, onChange, ariaLabel, name, icon, showTags }: {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, option: Option) => void;
  ariaLabel: string;
  name?: string;
  icon?: ReactNode;
  showTags?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [local, setLocal] = useState(defaultValue ?? options[0]?.value ?? '');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const selected = Math.max(0, options.findIndex(option => option.value === (value ?? local)));

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    setLocal(option.value);
    setOpen(false);
    onChange?.(option.value, option);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
      const index = open ? highlight : selected;
      setHighlight(event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
        : Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))));
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      choose(highlight);
    } else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const start = open ? highlight : selected;
      const match = options.findIndex((_, offset) => options[(start + offset + 1) % options.length].label.toLowerCase().startsWith(event.key.toLowerCase()));
      if (match >= 0) {
        event.preventDefault();
        setOpen(true);
        setHighlight((start + match + 1) % options.length);
      }
    }
  }

  return <div className="glide-select" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    {name && <input type="hidden" name={name} value={options[selected]?.value ?? ''} />}
    <button ref={trigger} type="button" className="glide-trigger" role="combobox"
      aria-label={ariaLabel} aria-expanded={open} aria-controls={id}
      aria-activedescendant={open ? `${id}-${highlight}` : undefined}
      disabled={!options.length} onKeyDown={handleKey}
      onClick={() => { setHighlight(selected); setOpen(!open); }}>
      {icon}<span>{options[selected]?.label}</span><ChevronDown aria-hidden="true" />
    </button>
    <div id={id} className="glide-menu" role="listbox" aria-label={ariaLabel} hidden={!open}>
      {options.map((option, index) => <div key={option.value} id={`${id}-${index}`}
        className="glide-option" role="option" aria-selected={selected === index}
        data-highlighted={highlight === index}
        onMouseEnter={() => setHighlight(index)}
        onPointerDown={event => event.preventDefault()}
        onClick={() => { choose(index); trigger.current?.focus(); }}>
        <span>{option.label}</span>{showTags && option.tag && <small>{option.tag}</small>}
        {selected === index && <Check aria-hidden="true" />}
      </div>)}
    </div>
  </div>;
}
