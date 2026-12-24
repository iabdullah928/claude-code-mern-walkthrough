import { useState } from 'react';

export default function NoteForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreate({ title, body });
    setTitle('');
    setBody('');
  }

  return (
    <form className="card note-form" onSubmit={handleSubmit}>
      <input
        placeholder="Title"
        value={title}
        maxLength={120}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Title"
      />
      <textarea
        placeholder="Write something…"
        value={body}
        rows={3}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Body"
      />
      <button type="submit" disabled={!title.trim()}>
        Add note
      </button>
    </form>
  );
}
