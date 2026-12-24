// All network calls live here so components never call fetch directly.
const BASE = '/api/notes';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function listNotes(q = '') {
  const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return request(`${BASE}${query}`);
}

export function createNote(note) {
  return request(BASE, { method: 'POST', body: JSON.stringify(note) });
}

export function updateNote(id, changes) {
  return request(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
}

export function deleteNote(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' });
}
