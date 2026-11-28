export const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(url, method = 'GET', body) {
  const r = await fetch(API + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(data?.message ? [].concat(data.message).join(', ') : 'Erreur serveur');
  return data;
}

export const api = {
  queues: () => request('/queues'),
  createQueue: (b) => request('/queues', 'POST', b),
  state: (id) => request(`/queues/${id}/state`),
  toggle: (id) => request(`/queues/${id}/toggle`, 'PATCH'),
  createTicket: (id, b) => request(`/queues/${id}/tickets`, 'POST', b),
  callNext: (id) => request(`/queues/${id}/call-next`, 'POST'),
  setStatus: (id, status) => request(`/tickets/${id}/status`, 'PATCH', { status }),
  ticket: (id) => request(`/tickets/${id}`),
};
