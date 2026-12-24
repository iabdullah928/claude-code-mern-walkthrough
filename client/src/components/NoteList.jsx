import { useState } from 'react';

function NoteItem({ note, onTogglePin, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);

  async function save() {
    await onSave(note, { title, body });
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="card">
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} aria-label="Edit title" />
        <textarea value={body} rows={3} onChange={(e) => setBody(e.target.value)} aria-label="Edit body" />
        <div className="actions">
          <button onClick={save} disabled={!title.trim()}>Save</button>
          <button className="secondary" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </li>
    );
  }

  return (
    <li className={`card ${note.pinned ? 'pinned' : ''}`}>
      <div className="note-head">
        <h2>{note.title}</h2>
        <button
          className="icon"
          onClick={() => onTogglePin(note)}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
          title={note.pinned ? 'Unpin' : 'Pin'}
        >
          {note.pinned ? '★' : '☆'}
        </button>
      </div>
      {note.body && <p>{note.body}</p>}
      <div className="actions">
        <span className="muted">Updated {new Date(note.updatedAt).toLocaleString()}</span>
        <button className="secondary" onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={() => onDelete(note)}>Delete</button>
      </div>
    </li>
  );
}

export default function NoteList({ notes, ...handlers }) {
  if (notes.length === 0) return <p className="muted">No notes yet.</p>;
  return (
    <ul className="note-list">
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} {...handlers} />
      ))}
    </ul>
  );
}
