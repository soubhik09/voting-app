import { useState, useEffect } from 'react';
import { getResults } from '../services/api';
import { FiBarChart2, FiRefreshCw } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const Results = () => {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await getResults();
      setResults(res.data.results);
      setTotalVotes(res.data.totalVotes);
    } catch {
      console.error('Failed to fetch results');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  const maxVotes = Math.max(...results.map((r) => r.voteCount), 1);
  const leading = results[0];

  return (
    <div className="results-page">
      <div className="results-container">
        <div className="results-header">
          <div className="results-title-group">
            <FiBarChart2 className="results-icon" />
            <div>
              <h1>Live Results</h1>
              <p>Real-time vote count &mdash; auto-refreshes every 10 seconds</p>
            </div>
          </div>
          <div className="results-meta">
            <div className="total-votes-badge">
              <span className="total-count">{totalVotes}</span>
              <span className="total-label">Total Votes</span>
            </div>
            <button className="btn-refresh" onClick={fetchResults} disabled={loading}>
              <FiRefreshCw className={loading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {loading && results.length === 0 ? (
          <div className="loading-state">
            <span className="spinner-lg"></span>
            <p>Loading results...</p>
          </div>
        ) : (
          <>
            {leading && leading.voteCount > 0 && (
              <div className="leading-banner" style={{ '--party-color': leading.color }}>
                <div className="leading-symbol">{leading.symbol}</div>
                <div className="leading-info">
                  <span className="leading-label">Leading</span>
                  <span className="leading-name">{leading.name}</span>
                  <span className="leading-votes">{leading.voteCount} votes ({leading.percentage}%)</span>
                </div>
              </div>
            )}

            <div className="results-list">
              {results.map((party, index) => (
                <div key={party._id} className="result-card" style={{ '--party-color': party.color }}>
                  <div className="result-header">
                    <div className="result-rank">#{index + 1}</div>
                    <div className="result-party-info">
                      <span className="result-symbol">{party.symbol}</span>
                      <div>
                        <h3 className="result-abbr">{party.abbreviation}</h3>
                        <p className="result-name">{party.name}</p>
                      </div>
                    </div>
                    <div className="result-votes">
                      <span className="vote-count">{party.voteCount}</span>
                      <span className="vote-pct">{party.percentage}%</span>
                    </div>
                  </div>
                  <div className="result-bar-container">
                    <div
                      className="result-bar"
                      style={{
                        width: `${(party.voteCount / maxVotes) * 100}%`,
                        background: `linear-gradient(90deg, ${party.color}, ${party.color}88)`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="results-footer">
              <button className="btn-login-link" onClick={() => navigate('/login')}>
                Login to Vote
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Results;
