import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { notesApi } from '../api/client';

export function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    notesApi
      .get(id)
      .then(setNote)
      .catch((e) => setError(e?.error || 'Failed to load note'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSummarize = async () => {
    if (!note) return;
    setSummarizing(true);
    setError('');
    try {
      const res = await notesApi.summarize(id);
      setSummary(res.summary);
    } catch (e) {
      setError(e?.error || 'Summarization failed');
    } finally {
      setSummarizing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this note?')) return;
    try {
      await notesApi.delete(id);
      navigate('/notes');
    } catch (e) {
      setError(e?.error || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="screen-center">
        <div className="spinner" aria-label="Loading" />
      </div>
    );
  }
  if (!note) {
    return (
      <div className="form-page">
        <div className="alert alert-error">{error || 'Note not found'}</div>
        <Link to="/notes" className="btn btn-ghost">Back to notes</Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-header detail-header-note">
        <h1>{note.title || 'Untitled'}</h1>
        <div className="detail-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleSummarize}
            disabled={summarizing || !note.content?.trim()}
          >
            {summarizing ? 'Summarizing…' : '✨ Summarize'}
          </button>
          <Link to={`/notes/${id}/edit`} className="btn btn-primary">
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {summary && (
        <div className="summary-box">
          <h2>Summary</h2>
          <p>{summary}</p>
        </div>
      )}
      <div className="detail-body">
        {note.content ? (
          <pre className="note-content">{note.content}</pre>
        ) : (
          <p className="muted">No content.</p>
        )}
      </div>
      <p className="detail-meta">
        Updated {new Date(note.updated_at).toLocaleString()}
      </p>
      <p className="detail-footer">
        <Link to="/notes">← Back to notes</Link>
      </p>
    </div>
  );
}

