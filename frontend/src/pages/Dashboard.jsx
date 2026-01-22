import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <h1>Welcome, {user?.username}</h1>
      <p className="dashboard-intro">
        Organize your tasks and notes in one place. Get started by creating a task or a note.
      </p>
      <div className="dashboard-actions">
        <Link to="/tasks" className="card-link">
          <span className="card-link-icon">✓</span>
          <h2>Tasks</h2>
          <p>Create and track your to-dos with due dates and priorities.</p>
        </Link>
        <Link to="/notes" className="card-link">
          <span className="card-link-icon">📝</span>
          <h2>Notes</h2>
          <p>Write notes, attach them to tasks, and use AI summarization.</p>
        </Link>
      </div>
    </div>
  );
}

