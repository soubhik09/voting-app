import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUser, FiLock, FiLogIn } from 'react-icons/fi';

const Login = () => {
  const [voterId, setVoterId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await loginUser({ voterId, password });
      login(res.data.token, res.data.user);
      toast.success(`Welcome, ${res.data.user.name}!`);
      navigate('/vote');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="23" stroke="url(#grad1)" strokeWidth="2" />
              <path d="M24 12v24M12 24h24" stroke="url(#grad1)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M17 17l14 14M31 17L17 31" stroke="url(#grad1)" strokeWidth="1" strokeLinecap="round" opacity="0.3" />
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="48" y2="48">
                  <stop stopColor="#667eea" />
                  <stop offset="1" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1>VoteIndia</h1>
          <p>Secure Digital Voting System</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <FiUser className="input-icon" />
            <input
              type="text"
              placeholder="Voter ID"
              value={voterId}
              onChange={(e) => setVoterId(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="input-group">
            <FiLock className="input-icon" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-login" disabled={isLoading}>
            {isLoading ? (
              <span className="spinner"></span>
            ) : (
              <>
                <FiLogIn /> Sign In to Vote
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <button className="btn-link" onClick={() => navigate('/results')}>
            View Live Results
          </button>
        </div>

        {/* <div className="demo-credentials">
          <p className="demo-title">Demo Credentials</p>
          <div className="demo-grid">
            <div className="demo-item">
              <span className="demo-label">Admin</span>
              <span className="demo-value">ADMIN001 / admin123</span>
            </div>
            <div className="demo-item">
              <span className="demo-label">Voter</span>
              <span className="demo-value">VOTER001 / vote123</span>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Login;
