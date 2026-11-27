'use client';
import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { format, parseISO, startOfDay } from 'date-fns';
import { id } from 'date-fns/locale';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

export function HistoryDatePicker({ value, earliest, onChange }: { earliest: string; value: string; onChange: (day: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = parseISO(value);
  return <div className="date-filter">Tanggal
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><button className="button secondary" aria-label={'Tanggal, ' + format(selected, 'd MMMM yyyy', { locale: id })}>
        <CalendarDays />{format(selected, 'd MMMM yyyy', { locale: id })}
      </button></PopoverTrigger>
      <PopoverContent align="end" className="history-calendar">
        <Calendar mode="single" locale={id} selected={selected} defaultMonth={selected}
          disabled={[{ before: parseISO(earliest) }, { after: startOfDay(new Date()) }]} onSelect={day => {
            if (day) { onChange(format(day, 'yyyy-MM-dd')); setOpen(false); }
          }} />
      </PopoverContent>
    </Popover>
  </div>;
}
