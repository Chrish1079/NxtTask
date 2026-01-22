import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../api/client';

export function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    tasksApi
      .get(id)
      .then(setTask)
      .catch((e) => setError(e?.error || 'Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleComplete = async () => {
    if (!task) return;
    try {
      const updated = await tasksApi.update(task.id, { completed: !task.completed });
      setTask(updated);
    } catch (e) {
      setError(e?.error || 'Update failed');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksApi.delete(id);
      navigate('/tasks');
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
  if (!task) {
    return (
      <div className="form-page">
        <div className="alert alert-error">{error || 'Task not found'}</div>
        <Link to="/tasks" className="btn btn-ghost">Back to tasks</Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={toggleComplete}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        />
        <div className="detail-title-wrap">
          <h1 className={task.completed ? 'completed' : ''}>{task.title}</h1>
          <span className={`pill priority-${task.priority}`}>{task.priority}</span>
          {task.due_date && (
            <span className="detail-meta">
              Due {new Date(task.due_date).toLocaleDateString()}
            </span>
          )}
        </div>
        <div className="detail-actions">
          <Link to={`/tasks/${id}/edit`} className="btn btn-primary">
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {task.description && (
        <div className="detail-body">
          <h2>Description</h2>
          <p>{task.description}</p>
        </div>
      )}
      <p className="detail-footer">
        <Link to="/tasks">← Back to tasks</Link>
      </p>
    </div>
  );
}

