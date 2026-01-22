import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notesApi } from '../api/client';
import { Pagination } from '../components/Pagination';

export function NoteList() {
  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadNotes = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await notesApi.list(page, perPage);
        setNotes(response.items || []);
        setPagination(response.pagination || null);
      } catch (e) {
        // Don't show error if it's an auth error (will be handled by auth system)
        if (e?.status !== 401) {
          setError(e?.error || 'Failed to load notes');
        }
      } finally {
        setLoading(false);
      }
    };
    loadNotes();
  }, [page, perPage]);

  const handleDelete = async (e, noteId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Delete this note?')) return;
    try {
      await notesApi.delete(noteId);
      // Reload current page after delete
      const response = await notesApi.list(page, perPage);
      setNotes(response.items || []);
      setPagination(response.pagination || null);
    } catch (err) {
      setError(err?.error || 'Delete failed');
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="screen-center">
        <div className="spinner" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="resource-page">
      <div className="resource-header">
        <h1>Notes</h1>
        <Link to="/notes/new" className="btn btn-primary">
          New note
        </Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {notes.length === 0 && !loading ? (
        <p className="empty-state">No notes yet. Create one to get started.</p>
      ) : (
        <>
          <ul className="note-list">
            {notes.map((n) => (
              <li key={n.id} className="note-item">
                <Link to={`/notes/${n.id}`} className="note-link">
                  <span className="note-title">{n.title}</span>
                  {n.content && (
                    <span className="note-preview">
                      {n.content.slice(0, 80)}
                      {n.content.length > 80 ? '…' : ''}
                    </span>
                  )}
                  <span className="note-meta">
                    Updated {new Date(n.updated_at).toLocaleDateString()}
                  </span>
                </Link>
                <button
                  type="button"
                  className="btn-icon btn-danger"
                  onClick={(e) => handleDelete(e, n.id)}
                  aria-label={`Delete note "${n.title}"`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          {pagination && (
            <Pagination pagination={pagination} onPageChange={handlePageChange} />
          )}
        </>
      )}
    </div>
  );
}

