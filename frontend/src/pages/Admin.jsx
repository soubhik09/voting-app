import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { createVoter, getVoters, deleteVoter } from '../services/api';
import { toast } from 'react-toastify';
import { FiUserPlus, FiUsers, FiCopy, FiTrash2 } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [voters, setVoters] = useState([]);
  const [form, setForm] = useState({ name: '', voterId: '', password: '' });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/vote');
      return;
    }
    loadVoters();
  }, [user]);

  const loadVoters = async () => {
    try {
      const res = await getVoters();
      setVoters(res.data);
    } catch {
      toast.error('Failed to load voters');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await createVoter(form);
      toast.success(`Voter ${form.name} created successfully!`);
      setForm({ name: '', voterId: '', password: '' });
      loadVoters();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create voter');
    } finally {
      setIsCreating(false);
    }
  };

  const copyCredentials = (voter) => {
    navigator.clipboard.writeText(`Voter ID: ${voter.voterId}\nPassword: (as set by admin)`);
    toast.info('Credentials copied!');
  };

  const handleDelete = async (voter) => {
    if (!window.confirm(`Delete voter "${voter.name}" (${voter.voterId})?`)) return;
    try {
      await deleteVoter(voter._id);
      toast.success('Voter deleted');
      loadVoters();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete voter');
    }
  };

  const votedCount = voters.filter((v) => v.hasVoted).length;

  return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Manage voters and monitor election progress</p>
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <FiUsers className="stat-icon" />
            <div>
              <span className="stat-value">{voters.length}</span>
              <span className="stat-label">Total Voters</span>
            </div>
          </div>
          <div className="stat-card stat-voted">
            <div>
              <span className="stat-value">{votedCount}</span>
              <span className="stat-label">Voted</span>
            </div>
          </div>
          <div className="stat-card stat-pending">
            <div>
              <span className="stat-value">{voters.length - votedCount}</span>
              <span className="stat-label">Pending</span>
            </div>
          </div>
          <div className="stat-card stat-turnout">
            <div>
              <span className="stat-value">
                {voters.length > 0 ? ((votedCount / voters.length) * 100).toFixed(0) : 0}%
              </span>
              <span className="stat-label">Turnout</span>
            </div>
          </div>
        </div>

        <div className="admin-grid">
          <div className="admin-card create-card">
            <h2><FiUserPlus /> Create New Voter</h2>
            <form onSubmit={handleCreate} className="create-form">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Voter ID (e.g., VOTER011)"
                value={form.voterId}
                onChange={(e) => setForm({ ...form, voterId: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="submit" className="btn-create" disabled={isCreating}>
                {isCreating ? <span className="spinner"></span> : 'Create Voter'}
              </button>
            </form>
          </div>

          <div className="admin-card voters-card">
            <h2><FiUsers /> Registered Voters</h2>
            <div className="voters-list">
              {voters.length === 0 ? (
                <p className="no-voters">No voters registered yet.</p>
              ) : (
                voters.map((voter) => (
                  <div key={voter._id} className={`voter-row ${voter.hasVoted ? 'voted' : ''}`}>
                    <div className="voter-info">
                      <span className="voter-name">{voter.name}</span>
                      <span className="voter-id">{voter.voterId}</span>
                    </div>
                    <div className="voter-status">
                      <span className={`status-badge ${voter.hasVoted ? 'badge-voted' : 'badge-pending'}`}>
                        {voter.hasVoted ? 'Voted' : 'Pending'}
                      </span>
                      <button className="btn-copy" onClick={() => copyCredentials(voter)} title="Copy credentials">
                        <FiCopy />
                      </button>
                      {!voter.hasVoted && (
                        <button className="btn-delete" onClick={() => handleDelete(voter)} title="Delete voter">
                          <FiTrash2 />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
