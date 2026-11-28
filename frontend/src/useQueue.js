import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API, api } from './api';

// Charge l'état d'une file puis reste synchronisé en temps réel (Socket.io).
export function useQueue(queueId) {
  const [state, setState] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!queueId) return;
    const id = Number(queueId);
    setState(null);
    const load = () => api.state(id).then(setState).catch(() => {});
    load();

    const socket = io(API);
    socket.on('connect', () => {
      setConnected(true);
      socket.emit('queue:join', id);
      load(); // resynchronise après une reconnexion
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('queue:update', (p) => p.queueId === id && setState(p.state));

    return () => {
      socket.emit('queue:leave', id);
      socket.disconnect();
    };
  }, [queueId]);

  return { state, connected };
}
