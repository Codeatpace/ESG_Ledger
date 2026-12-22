import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate, Link } from 'react-router-dom';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <nav style={{ background: '#f5f5f5', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/dashboard" style={{ textDecoration: 'none', color: '#333', fontWeight: 'bold' }}>
            Emissions Ledger
          </Link>
          <Link to="/dashboard" style={{ textDecoration: 'none', color: '#666' }}>
            Dashboard
          </Link>
          {user?.role === 'maker' && (
            <Link to="/records/new" style={{ textDecoration: 'none', color: '#666' }}>
              New Record
            </Link>
          )}
          <Link to="/records" style={{ textDecoration: 'none', color: '#666' }}>
            {user?.role === 'maker' ? 'My Records' : 'All Records'}
          </Link>
          {user?.role === 'checker' && (
            <Link to="/review" style={{ textDecoration: 'none', color: '#666' }}>
              Review Queue
            </Link>
          )}
        </div>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <span style={{ fontSize: '14px' }}>{user?.name} ({user?.role})</span>
          <button
            onClick={handleLogout}
            style={{ padding: '5px 15px', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </nav>
      <main style={{ padding: '20px' }}>
        {children}
      </main>
    </div>
  );
}
