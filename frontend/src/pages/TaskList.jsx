import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi } from '../api/client';
import { Pagination } from '../components/Pagination';

export function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await tasksApi.list(page, perPage);
        setTasks(response.items || []);
        setPagination(response.pagination || null);
      } catch (e) {
        // Don't show error if it's an auth error (will be handled by auth system)
        if (e?.status !== 401) {
          setError(e?.error || 'Failed to load tasks');
        }
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, [page, perPage]);

  const toggleComplete = async (task) => {
    try {
      const updated = await tasksApi.update(task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (e) {
      setError(e?.error || 'Update failed');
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
        <h1>Tasks</h1>
        <Link to="/tasks/new" className="btn btn-primary">
          New task
        </Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {tasks.length === 0 && !loading ? (
        <p className="empty-state">No tasks yet. Create one to get started.</p>
      ) : (
        <>
          <ul className="task-list">
            {tasks.map((t) => (
              <li key={t.id} className={`task-item ${t.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleComplete(t)}
                  aria-label={`Mark "${t.title}" as ${t.completed ? 'incomplete' : 'complete'}`}
                />
                <Link to={`/tasks/${t.id}`} className="task-link">
                  <span className="task-title">{t.title}</span>
                  {t.due_date && (
                    <span className="task-meta">Due {new Date(t.due_date).toLocaleDateString()}</span>
                  )}
                  <span className={`pill priority-${t.priority}`}>{t.priority}</span>
                </Link>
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

