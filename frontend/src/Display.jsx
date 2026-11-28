import { useQueue } from './useQueue';
import { ConnDot } from './ui.jsx';

// Écran de salle d'attente (à afficher sur une TV)
export default function Display({ queueId }) {
  const { state, connected } = useQueue(queueId);
  if (!state) return <p className="muted">Chargement…</p>;

  const current = state.tickets.filter((t) => t.status === 'called').at(-1);
  const next = state.tickets
    .filter((t) => t.status === 'waiting')
    .sort((a, b) => a.position - b.position)
    .slice(0, 6);

  return (
    <div className="tv">
      <div className="between">
        <div><h1>{state.queue.name}</h1><p className="muted">{state.queue.doctor}</p></div>
        <ConnDot on={connected} />
      </div>
      <div className="tv-now">
        <span>Numéro appelé</span>
        <div className="huge">{current ? `#${current.number}` : '—'}</div>
        {current && <p>{current.customerName}</p>}
      </div>
      <h2>Prochains patients</h2>
      <div className="tv-next">
        {next.length === 0 && <p className="muted">Aucun patient en attente</p>}
        {next.map((t) => (
          <div key={t.id} className={t.priority === 'urgent' ? 'chip urgent-chip' : 'chip'}>
            #{t.number}<small>~{t.estimatedMinutes} min</small>
          </div>
        ))}
      </div>
      <p className="muted">Attente moyenne aujourd'hui : {state.stats.avgWaitMinutes} min</p>
    </div>
  );
}
