import { useCallback, useEffect, useRef, useState } from 'react';
import { createNote, deleteNote, listNotes, updateNote } from './api.js';
import NoteForm from './components/NoteForm.jsx';
import NoteList from './components/NoteList.jsx';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { text, undo? }
  const searchRef = useRef(null);
  const titleRef = useRef(null);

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

  // Keyboard shortcuts: "/" focuses search, "n" starts a new note.
  useEffect(() => {
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(input|textarea|select)$/i.test(document.activeElement?.tagName)) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'n') { e.preventDefault(); titleRef.current?.focus(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  async function run(action) {
    try {
      setError('');
      const result = await action();
      await refresh(search);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  async function handleDelete(note) {
    await run(() => deleteNote(note.id));
    setToast({
      text: `Deleted “${note.title}”`,
      undo: () => run(() => createNote({ title: note.title, body: note.body, pinned: note.pinned })),
    });
  }

  const pinned = notes.filter((n) => n.pinned);
  const others = notes.filter((n) => !n.pinned);
  const handlers = {
    onTogglePin: (n) => run(() => updateNote(n.id, { pinned: !n.pinned })),
    onSave: (n, changes) => run(() => updateNote(n.id, changes)),
    onDelete: handleDelete,
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <rect x="3" y="2" width="18" height="22" rx="3" fill="currentColor" />
            <path d="M8 8h9M8 12h9M8 16h5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>Notes</span>
        </div>
        <label className="search">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            placeholder="Search titles and text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearch('')}
            aria-label="Search notes"
          />
          {!search && <kbd>/</kbd>}
        </label>
      </header>

      <div className="layout">
        <aside className="composer-col">
          <NoteForm titleRef={titleRef} onCreate={(note) => run(() => createNote(note))} />
          <p className="hint">
            <kbd>n</kbd> new note · <kbd>/</kbd> search · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> save
          </p>
        </aside>

        <main className="notes-col" aria-busy={loading}>
          {error && (
            <div className="banner" role="alert">
              <span>{error}</span>
              <button className="btn ghost" onClick={() => refresh(search)}>Try again</button>
            </div>
          )}

          {loading ? (
            <div className="grid" aria-label="Loading notes">
              {[0, 1, 2, 3].map((i) => <div key={i} className="note skeleton" />)}
            </div>
          ) : notes.length === 0 ? (
            <div className="empty">
              {search ? (
                <>
                  <h2>No notes match “{search}”</h2>
                  <p>Search looks in titles and note text. <button className="link" onClick={() => setSearch('')}>Clear the search</button></p>
                </>
              ) : (
                <>
                  <h2>No notes yet</h2>
                  <p>Write your first one on the left. Pinned notes stay at the top.</p>
                </>
              )}
            </div>
          ) : (
            <>
              {search && <p className="result-line">{notes.length} {notes.length === 1 ? 'note matches' : 'notes match'} “{search}”</p>}
              {pinned.length > 0 && (
                <section>
                  <h2 className="section-title">Pinned <span>{pinned.length}</span></h2>
                  <NoteList notes={pinned} {...handlers} />
                </section>
              )}
              {others.length > 0 && (
                <section>
                  {pinned.length > 0 && <h2 className="section-title">Everything else <span>{others.length}</span></h2>}
                  <NoteList notes={others} {...handlers} />
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && (
            <button className="link" onClick={() => { toast.undo(); setToast(null); }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}
