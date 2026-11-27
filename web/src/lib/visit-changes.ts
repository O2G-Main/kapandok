'use client';
import { useSessionField, useWorkspace } from './api/resource';

type Slot = { id: string; hari: string; jam: string };
type Change = { slot: Slot; held_until: number };

export function useVisitChanges() {
  const { apply } = useWorkspace();
  const [changes, setChanges] = useSessionField<Record<string, Change>>('visit-changes', {});
  const [done, setDone] = useSessionField<string[]>('followup-done', []);

  function schedule(code: string, slot: Slot) {
    if (Object.values(changes).some(c => c.slot.id === slot.id)) return false;
    setChanges(old => ({ ...old, [code]: { slot, held_until: Date.now() + 300_000 } }));
    if (!done.includes(code)) setDone(old => [...old, code]);
    apply(`Jadwal ulang ${code} ke ${slot.hari} pukul ${slot.jam}`, prev => prev);
    return true;
  }

  function cancel(code: string) {
    if (!changes[code] || Date.now() >= changes[code].held_until) return false;
    setChanges(old => { const next = { ...old }; delete next[code]; return next; });
    setDone(old => old.filter(id => id !== code));
    apply(`Jadwal ulang ${code} dibatalkan`, prev => prev);
    return true;
  }
  return { changes, schedule, cancel };
}
