import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiBarChart2, FiGrid, FiSettings } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => navigate('/vote')}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="23" stroke="url(#navGrad)" strokeWidth="2" />
            <path d="M24 12v24M12 24h24" stroke="url(#navGrad)" strokeWidth="2.5" strokeLinecap="round" />
            <defs>
              <linearGradient id="navGrad" x1="0" y1="0" x2="48" y2="48">
                <stop stopColor="#667eea" />
                <stop offset="1" stopColor="#764ba2" />
              </linearGradient>
            </defs>
          </svg>
          <span>VoteIndia</span>
        </div>

        <div className="navbar-links">
          <button onClick={() => navigate('/vote')} title="Vote">
            <FiGrid /> Vote
          </button>
          <button onClick={() => navigate('/results')} title="Results">
            <FiBarChart2 /> Results
          </button>
          {user?.role === 'admin' && (
            <button onClick={() => navigate('/admin')} title="Admin">
              <FiSettings /> Admin
            </button>
          )}
        </div>

        <div className="navbar-user">
          <span className="user-name">{user?.name}</span>
          <button className="btn-logout" onClick={handleLogout}>
            <FiLogOut />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
