import { useState } from 'react';
import { api } from './api';
import { useQueue } from './useQueue';
import { ConnDot } from './ui.jsx';

// Borne patient : prise de ticket, puis redirection vers le suivi
export default function Kiosk({ queueId }) {
  const { state, connected } = useQueue(queueId);
  const [name, setName] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return;
    try {
      const t = await api.createTicket(queueId, { customerName: name.trim(), priority: urgent ? 'urgent' : 'normal' });
      window.location.hash = `#/track/${t.id}`;
    } catch (err) {
      setError(err.message);
    }
  };

  if (!state) return <p className="muted">Chargement…</p>;
  const { queue, stats } = state;

  return (
    <section className="card narrow">
      <div className="between"><h2>{queue.name}</h2><ConnDot on={connected} /></div>
      <p className="muted">{queue.doctor}</p>
      <div className="stats">
        <div className="stat"><strong>{stats.waiting}</strong><span>patients en attente</span></div>
        <div className="stat"><strong>~{stats.waiting * queue.avgMinutes} min</strong><span>attente estimée</span></div>
      </div>

      {!queue.isOpen ? (
        <p className="alert">Cette consultation est fermée pour le moment.</p>
      ) : (
        <form onSubmit={submit} className="col">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom et prénom" />
          <label className="check">
            <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
            Cas urgent (priorité médicale)
          </label>
          <button>Prendre un ticket</button>
          {error && <p className="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
