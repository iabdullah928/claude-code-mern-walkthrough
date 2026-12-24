import { useState } from 'react';

const TITLE_MAX = 120;

export default function NoteForm({ onCreate, titleRef }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e?.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onCreate({ title, body, pinned });
      setTitle('');
      setBody('');
      setPinned(false);
      titleRef?.current?.focus();
    } catch {
      // App shows the error; keep what was typed so nothing is lost.
    } finally {
      setSaving(false);
    }
  }

  // Ctrl/Cmd + Enter saves from anywhere in the form.
  function onKeyDown(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e);
  }

  const left = TITLE_MAX - title.length;

  return (
    <form className="composer" onSubmit={handleSubmit} onKeyDown={onKeyDown}>
      <h2 className="composer-title">New note</h2>
      <input
        ref={titleRef}
        className="title-input"
        placeholder="Title"
        value={title}
        maxLength={TITLE_MAX}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Title"
      />
      <textarea
        placeholder="Write something…"
        value={body}
        rows={6}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Note text"
      />
      <div className="composer-foot">
        <label className="pin-toggle">
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          <span>Pin to top</span>
        </label>
        {left <= 20 && <span className={`counter ${left <= 5 ? 'low' : ''}`}>{left} left</span>}
        <button className="btn primary" type="submit" disabled={!title.trim() || saving}>
          {saving ? 'Saving…' : 'Save note'}
        </button>
      </div>
    </form>
  );
}
