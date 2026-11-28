import { useEffect, useState } from 'react';
import { api } from './api';
import { QueueChooser } from './ui.jsx';
import Staff from './Staff.jsx';
import Kiosk from './Kiosk.jsx';
import Display from './Display.jsx';
import Track from './Track.jsx';

// Mini routeur basé sur le hash de l'URL (#/kiosk/1, #/track/12 ...)
function useHash() {
  const [hash, setHash] = useState(window.location.hash || '#/');
  useEffect(() => {
    const on = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

export default function App() {
  const [queues, setQueues] = useState([]);
  const reload = () => api.queues().then(setQueues).catch(() => {});
  useEffect(() => { reload(); }, []);

  const [page, id] = useHash().slice(2).split('/');

  let view;
  if (page === 'kiosk') view = id ? <Kiosk queueId={id} /> : <QueueChooser queues={queues} base="kiosk" title="Choisissez votre consultation" />;
  else if (page === 'display') view = id ? <Display queueId={id} /> : <QueueChooser queues={queues} base="display" title="Écran de salle : choisissez un service" />;
  else if (page === 'track') view = <Track ticketId={id} />;
  else view = <Staff queues={queues} reload={reload} />;

  const fullscreen = page === 'display' && id;

  return (
    <div className={fullscreen ? 'app wide' : 'app'}>
      {!fullscreen && (
        <header>
          <h1>QueueFlow <small>Clinic</small></h1>
          <nav>
            <a className={!page ? 'on' : ''} href="#/">Personnel</a>
            <a className={page === 'kiosk' ? 'on' : ''} href="#/kiosk">Borne patient</a>
            <a className={page === 'display' ? 'on' : ''} href="#/display">Écran de salle</a>
          </nav>
        </header>
      )}
      {view}
    </div>
  );
}
