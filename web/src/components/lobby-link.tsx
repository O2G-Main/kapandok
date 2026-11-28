'use client';

import { useEffect } from 'react';
import { Monitor } from 'lucide-react';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import { persistent } from '@/lib/api/demo';
import { lobbySchedule, type LobbyMessage } from '@/lib/lobby';

export function LobbyLink() {
  const [channel, setChannel] = useSessionField('lobby-channel', '');
  return <a href="/layar/ruang-tunggu" target="_blank" rel="noopener noreferrer" className="button ghost"
    onClick={event => {
      if (persistent || !('BroadcastChannel' in window) || !crypto.randomUUID) return;
      const token = channel || crypto.randomUUID();
      setChannel(token);
      event.currentTarget.href = '/layar/ruang-tunggu?berpasangan=1#' + token;
    }}><Monitor aria-hidden="true" />Buka layar lobi</a>;
}

export function LobbyPublisher() {
  const { data, log } = useWorkspace();
  const [token] = useSessionField('lobby-channel', '');
  const [source] = useSessionField('source', 'Data sintesis');
  useEffect(() => {
    if (!token) return;
    const channel = new BroadcastChannel('kapandok-lobi-' + token);
    const board = lobbySchedule(data, log[0]?.time);
    // Imported visits supply individual slots, not official practice hours.
    if (source !== 'Data sintesis') board.sessions = [];
    const publish = () => channel.postMessage({ type: 'schedule', board } satisfies LobbyMessage);
    const disconnect = () => channel.postMessage({ type: 'offline' } satisfies LobbyMessage);
    channel.onmessage = event => { if (event.data?.type === 'request') publish(); };
    publish();
    window.addEventListener('pagehide', disconnect);
    return () => {
      window.removeEventListener('pagehide', disconnect);
      channel.close();
    };
  }, [data, log, source, token]);
  return null;
}
