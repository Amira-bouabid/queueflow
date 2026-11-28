import { useEffect, useState } from 'react';
import { api } from './api';
import { useQueue } from './useQueue';
import { ConnDot, Stat, StatusBadge } from './ui.jsx';

export default function Staff({ queues, reload }) {
  const [qid, setQid] = useState(null);
  const [form, setForm] = useState({ name: '', doctor: '', avgMinutes: 10 });
  const { state, connected } = useQueue(qid);

  useEffect(() => { if (!qid && queues.length) setQid(queues[0].id); }, [queues]);

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const q = await api.createQueue({
      name: form.name.trim(),
      doctor: form.doctor.trim(),
      avgMinutes: Number(form.avgMinutes) || 10,
    });
    setForm({ name: '', doctor: '', avgMinutes: 10 });
    await reload();
    setQid(q.id);
  };

  const s = state?.stats;
  const called = state?.tickets.filter((t) => t.status === 'called').at(-1);
  const active = state?.tickets.filter((t) => t.status === 'waiting' || t.status === 'called') ?? [];
  const history = state?.tickets.filter((t) => t.status === 'served' || t.status === 'cancelled') ?? [];

  return (
    <>
      <section className="card">
        <div className="between"><h2>Services de la clinique</h2><ConnDot on={connected} /></div>
        <div className="tabs">
          {queues.map((q) => (
            <button key={q.id} className={q.id === qid ? 'tab active' : 'tab'} onClick={() => setQid(q.id)}>
              {q.name}{q.doctor && ` · ${q.doctor}`}
            </button>
          ))}
        </div>
        <form onSubmit={create} className="row wrap">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Service (ex : Cardiologie)" />
          <input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} placeholder="Médecin" />
          <input type="number" min="1" max="120" className="small" value={form.avgMinutes}
            onChange={(e) => setForm({ ...form, avgMinutes: e.target.value })} title="Durée moyenne (min)" />
          <button>Ajouter</button>
        </form>
      </section>

      {state && (
        <>
          <section className="card">
            <div className="between">
              <div>
                <h2>{state.queue.name} {state.queue.doctor && <small>· {state.queue.doctor}</small>}</h2>
                <p className="muted">
                  File {state.queue.isOpen ? 'ouverte' : 'fermée'} · consultation moyenne prévue : {state.queue.avgMinutes} min
                </p>
              </div>
              <button className="ghost" onClick={() => api.toggle(qid)}>
                {state.queue.isOpen ? 'Fermer la file' : 'Rouvrir la file'}
              </button>
            </div>
            <div className="stats">
              <Stat value={called ? `#${called.number}` : '—'} label="En consultation" />
              <Stat value={s.waiting} label="En attente" />
              <Stat value={s.served} label="Consultés aujourd'hui" />
              <Stat value={`${s.avgWaitMinutes} min`} label="Attente moyenne" />
              <Stat value={`${s.avgConsultMinutes} min`} label="Durée moy. consultation" />
            </div>
            <div className="row">
              <button onClick={() => api.callNext(qid)}>Appeler le patient suivant</button>
              <a className="link" href={`#/kiosk/${qid}`} target="_blank" rel="noreferrer">Borne ↗</a>
              <a className="link" href={`#/display/${qid}`} target="_blank" rel="noreferrer">Écran de salle ↗</a>
            </div>
          </section>

          <section className="card">
            <h2>File active</h2>
            {active.length === 0 && <p className="muted">Aucun patient en attente.</p>}
            <ul className="tickets">
              {active.map((t) => (
                <li key={t.id}>
                  <b>#{t.number}</b>
                  <span className="who">{t.customerName}{t.priority === 'urgent' && <em className="urgent">URGENT</em>}</span>
                  {t.status === 'waiting' && <span className="muted">~{t.estimatedMinutes} min</span>}
                  <StatusBadge status={t.status} />
                  <span className="actions">
                    {t.status === 'waiting' && <button className="ghost" onClick={() => api.setStatus(t.id, 'called')}>Appeler</button>}
                    {t.status === 'called' && <button onClick={() => api.setStatus(t.id, 'served')}>Terminé</button>}
                    <button className="ghost" onClick={() => api.setStatus(t.id, 'cancelled')}>Annuler</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {history.length > 0 && (
            <section className="card">
              <h2>Historique du jour</h2>
              <ul className="tickets faded">
                {history.map((t) => (
                  <li key={t.id}><b>#{t.number}</b><span className="who">{t.customerName}</span><StatusBadge status={t.status} /></li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
