import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          NxtTask
        </Link>
        <nav className="nav">
          <Link to="/">Dashboard</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/notes">Notes</Link>
          <span className="user">
            {user?.username}
            <button type="button" className="btn-ghost" onClick={handleLogout}>
              Log out
            </button>
          </span>
        </nav>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}

