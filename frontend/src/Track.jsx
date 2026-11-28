import { useEffect, useState } from 'react';
import { api } from './api';
import { useQueue } from './useQueue';
import { ConnDot } from './ui.jsx';

// Suivi du ticket côté patient (utilisable sur téléphone)
export default function Track({ ticketId }) {
  const [info, setInfo] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api.ticket(ticketId).then(setInfo).catch(() => setMissing(true)); }, [ticketId]);

  const { state, connected } = useQueue(info?.queueId);
  const t = state?.tickets.find((x) => x.id === Number(ticketId));
  const current = state?.tickets.filter((x) => x.status === 'called').at(-1);

  useEffect(() => {
    if (t?.status === 'called') document.title = "C'est votre tour !";
    return () => { document.title = 'QueueFlow'; };
  }, [t?.status]);

  if (missing) return <section className="card"><p className="alert">Ticket introuvable.</p></section>;
  if (!state || !t) return <p className="muted">Chargement…</p>;

  const head = {
    waiting: `Patients devant vous : ${t.position - 1}`,
    called: "C'est votre tour ! Présentez-vous au cabinet.",
    served: 'Consultation terminée. Merci de votre visite.',
    cancelled: 'Ce ticket a été annulé.',
  }[t.status];

  return (
    <section className={`card narrow center ${t.status === 'called' ? 'pulse' : ''}`}>
      <div className="between"><span className="muted">{state.queue.name} · {state.queue.doctor}</span><ConnDot on={connected} /></div>
      <p className="muted">Votre ticket</p>
      <div className="big">#{t.number}</div>
      <p><b>{t.customerName}</b>{t.priority === 'urgent' && <em className="urgent">URGENT</em>}</p>
      <p className="headline">{head}</p>
      {t.status === 'waiting' && <p>Attente estimée : <b>~{t.estimatedMinutes} min</b></p>}
      <p className="muted">Numéro en consultation : {current ? `#${current.number}` : '—'}</p>
    </section>
  );
}
