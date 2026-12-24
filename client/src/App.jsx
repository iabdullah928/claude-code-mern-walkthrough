import { useCallback, useEffect, useState } from 'react';
import { createNote, deleteNote, listNotes, updateNote } from './api.js';
import NoteForm from './components/NoteForm.jsx';
import NoteList from './components/NoteList.jsx';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (q) => {
    try {
      setError('');
      setNotes(await listNotes(q));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => refresh(search), 250);
    return () => clearTimeout(t);
  }, [search, refresh]);

  async function run(action) {
    try {
      setError('');
      await action();
      await refresh(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>Notes</h1>
        <input
          className="search"
          type="search"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      <NoteForm onCreate={(note) => run(() => createNote(note))} />

      {error && <p className="error" role="alert">{error}</p>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <NoteList
          notes={notes}
          onTogglePin={(n) => run(() => updateNote(n.id, { pinned: !n.pinned }))}
          onSave={(n, changes) => run(() => updateNote(n.id, changes))}
          onDelete={(n) => run(() => deleteNote(n.id))}
        />
      )}
    </main>
  );
}
