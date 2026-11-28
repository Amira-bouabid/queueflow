export const LABELS = { waiting: 'En attente', called: 'Appelé', served: 'Consulté', cancelled: 'Annulé' };

export const StatusBadge = ({ status }) => <span className={`badge b-${status}`}>{LABELS[status]}</span>;

export const Stat = ({ value, label }) => (
  <div className="stat"><strong>{value}</strong><span>{label}</span></div>
);

export const ConnDot = ({ on }) => (
  <span className={on ? 'dot on' : 'dot'}>{on ? 'Temps réel actif' : 'Hors ligne'}</span>
);

// Liste de choix d'un service (pour la borne et l'écran de salle)
export function QueueChooser({ queues, base, title }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <div className="grid">
        {queues.map((q) => (
          <a key={q.id} className="choice" href={`#/${base}/${q.id}`}>
            <b>{q.name}</b>
            <span>{q.doctor}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
