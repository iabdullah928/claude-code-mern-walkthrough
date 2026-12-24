import { useState } from 'react';

// "3 min ago", "yesterday", "Mar 4"
function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 172800) return 'yesterday';
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function PinIcon({ filled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M10.2 1.8l4 4-2.3.9-2.6 2.6.3 3.1-1.3 1.3-2.8-2.8-3.3 3.3-.9.2.2-.9 3.3-3.3-2.8-2.8 1.3-1.3 3.1.3 2.6-2.6z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NoteItem({ note, onTogglePin, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);

  function startEdit() {
    setTitle(note.title);
    setBody(note.body);
    setEditing(true);
  }

  async function save() {
    if (!title.trim()) return;
    try {
      await onSave(note, { title, body });
      setEditing(false);
    } catch {
      // App shows the error; stay in edit mode.
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') setEditing(false);
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save();
  }

  if (editing) {
    return (
      <li className="note editing" onKeyDown={onKeyDown}>
        <textarea
          className="title-input"
          value={title}
          maxLength={120}
          rows={Math.min(3, Math.max(1, Math.ceil(title.length / 26)))}
          onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => e.key === 'Enter' && !e.ctrlKey && !e.metaKey && e.preventDefault()}
          aria-label="Edit title"
          autoFocus
        />
        <textarea value={body} rows={6} onChange={(e) => setBody(e.target.value)} aria-label="Edit note text" />
        <div className="note-foot">
          <span className="muted">Esc to cancel</span>
          <button className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
          <button className="btn primary" onClick={save} disabled={!title.trim()}>Save</button>
        </div>
      </li>
    );
  }

  return (
    <li className={`note ${note.pinned ? 'pinned' : ''}`}>
      <div className="note-head">
        <h3>{note.title}</h3>
        <button
          className={`icon-btn pin ${note.pinned ? 'on' : ''}`}
          onClick={() => onTogglePin(note)}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
          aria-pressed={note.pinned}
          title={note.pinned ? 'Unpin' : 'Pin to top'}
        >
          <PinIcon filled={note.pinned} />
        </button>
      </div>
      {note.body && <p className="note-body">{note.body}</p>}
      <div className="note-foot">
        <time className="muted" dateTime={note.updatedAt} title={new Date(note.updatedAt).toLocaleString()}>
          Edited {timeAgo(note.updatedAt)}
        </time>
        <button className="btn ghost small" onClick={startEdit}>Edit</button>
        <button className="btn danger small" onClick={() => onDelete(note)}>Delete</button>
      </div>
    </li>
  );
}

export default function NoteList({ notes, ...handlers }) {
  return (
    <ul className="grid">
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} {...handlers} />
      ))}
    </ul>
  );
}
