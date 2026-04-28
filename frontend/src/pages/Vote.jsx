import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getParties, castVote } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import Navbar from '../components/Navbar';

const Vote = () => {
  const { user, logout, refreshUser } = useAuth();
  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedParty, setVotedParty] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.hasVoted) {
      setHasVoted(true);
    }
    loadParties();
  }, [user]);

  const loadParties = async () => {
    try {
      const res = await getParties();
      setParties(res.data);
    } catch {
      toast.error('Failed to load parties');
    }
  };

  const handleVote = async () => {
    if (!selectedParty) return;
    setIsLoading(true);

    try {
      const res = await castVote(selectedParty);
      setHasVoted(true);
      const party = parties.find((p) => p._id === selectedParty);
      setVotedParty(party);
      toast.success(res.data.message);
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cast vote');
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="vote-page">
      <Navbar />
      <div className="vote-container">
        <div className="vote-header">
          <h1>Cast Your Vote</h1>
          <p className="vote-subtitle">
            {hasVoted
              ? `Thank you, ${user?.name}! Your vote has been recorded.`
              : `Welcome, ${user?.name}. Select your preferred party.`}
          </p>
        </div>

        {!hasVoted ? (
          <>
            <div className="party-grid">
              {parties.map((party) => (
                <div
                  key={party._id}
                  className={`party-card ${selectedParty === party._id ? 'selected' : ''}`}
                  onClick={() => setSelectedParty(party._id)}
                  style={{ '--party-color': party.color }}
                >
                  <div className="party-glow" style={{ background: party.color }}></div>
                  <div className="party-symbol">{party.symbol}</div>
                  <div className="party-info">
                    <h2 className="party-abbr">{party.abbreviation}</h2>
                    <p className="party-name">{party.name}</p>
                  </div>
                  {selectedParty === party._id && (
                    <div className="selected-badge">
                      <FiCheckCircle />
                    </div>
                  )}
                  <div className="party-stripe" style={{ background: party.color }}></div>
                </div>
              ))}
            </div>

            {selectedParty && !showConfirm && (
              <div className="vote-action">
                <button
                  className="btn-vote"
                  onClick={() => setShowConfirm(true)}
                  style={{ '--party-color': parties.find((p) => p._id === selectedParty)?.color }}
                >
                  Confirm Vote for {parties.find((p) => p._id === selectedParty)?.abbreviation}
                  <FiArrowRight />
                </button>
              </div>
            )}

            {showConfirm && (
              <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
                <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
                  <h3>Confirm Your Vote</h3>
                  <p>
                    You are about to vote for{' '}
                    <strong style={{ color: parties.find((p) => p._id === selectedParty)?.color }}>
                      {parties.find((p) => p._id === selectedParty)?.name}
                    </strong>
                  </p>
                  <p className="confirm-warning">This action cannot be undone.</p>
                  <div className="confirm-actions">
                    <button className="btn-cancel" onClick={() => setShowConfirm(false)}>
                      Cancel
                    </button>
                    <button
                      className="btn-confirm-vote"
                      onClick={handleVote}
                      disabled={isLoading}
                      style={{ '--party-color': parties.find((p) => p._id === selectedParty)?.color }}
                    >
                      {isLoading ? <span className="spinner"></span> : 'Confirm Vote'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="voted-section">
            <div className="voted-card">
              <div className="voted-icon">
                <FiCheckCircle />
              </div>
              <h2>Vote Recorded!</h2>
              {votedParty && (
                <p className="voted-party-info">
                  You voted for <strong style={{ color: votedParty.color }}>{votedParty.name}</strong>
                </p>
              )}
              <button className="btn-results-link" onClick={() => navigate('/results')}>
                View Live Results <FiArrowRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vote;
