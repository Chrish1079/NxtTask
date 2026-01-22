import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { notesApi } from '../api/client';
import { tasksApi } from '../api/client';

export function NoteForm() {
  const { id } = useParams();
  const isEdit = Boolean(id) && id !== 'new';
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [taskId, setTaskId] = useState('');
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    tasksApi.list(1, 100) // Get up to 100 tasks for the dropdown
      .then((response) => setTasks(response.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    notesApi
      .get(id)
      .then((n) => {
        setTitle(n.title);
        setContent(n.content || '');
        setTaskId(n.task_id ? String(n.task_id) : '');
      })
      .catch((e) => setError(e?.error || 'Failed to load note'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { title: title || 'Untitled', content };
      if (taskId && taskId.trim()) {
        const parsedId = parseInt(taskId, 10);
        if (!isNaN(parsedId)) {
          payload.task_id = parsedId;
        }
      } else {
        payload.task_id = null;
      }
      if (isEdit) {
        await notesApi.update(id, payload);
        navigate(`/notes/${id}`);
      } else {
        const created = await notesApi.create(payload);
        navigate(`/notes/${created.id}`);
      }
    } catch (e) {
      console.error('Note save error:', e);
      setError(e?.error || e?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="screen-center">
        <div className="spinner" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="form-page">
      <h1>{isEdit ? 'Edit note' : 'New note'}</h1>
      <form onSubmit={handleSubmit} className="form">
        {error && <div className="alert alert-error">{error}</div>}
        <label>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
          />
        </label>
        <label>
          Link to task (optional)
          <select
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
          >
            <option value="">None</option>
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Content
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="Write your note…"
          />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create note'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

