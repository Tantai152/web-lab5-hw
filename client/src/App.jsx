import { useState, useEffect, useCallback } from 'react';
import ReelCard from './components/ReelCard.jsx';
import { FALLBACK_REELS } from './data/reelsData.js';

const API_BASE = 'http://localhost:5000';
const VOTER_HASH = 'voter-' + Math.random().toString(36).slice(2, 10);

export default function App() {
  const [reels, setReels] = useState([]);
  const [playerFilter, setPlayerFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [error, setError] = useState(null);
  const [endorsing, setEndorsing] = useState({});

  // Fetch reels with AbortController — cleanup on unmount.
  useEffect(() => {
    const controller = new AbortController();

    const fetchReels = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v2/reels`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to fetch reels');
        const data = await res.json();
        setReels(data);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setReels(FALLBACK_REELS);
      }
    };

    fetchReels();
    return () => controller.abort();
  }, []);

  // Derived filtering — zero secondary useEffect.
  const filteredReels = reels.filter((reel) => {
    const playerMatch = playerFilter === 'All' || reel.player === playerFilter;
    const stageMatch = stageFilter === 'All' || reel.stage === stageFilter;
    return playerMatch && stageMatch;
  });

  const players = ['All', ...new Set(reels.map((r) => r.player))];
  const stages = ['All', ...new Set(reels.map((r) => r.stage))];

  const handleEndorse = async (e, reelId) => {
    e.preventDefault();
    setEndorsing((prev) => ({ ...prev, [reelId]: true }));

    try {
      const res = await fetch(`${API_BASE}/api/v2/reels/${reelId}/endorse`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voterHash: VOTER_HASH }),
      });

      if (res.status === 409) {
        setError('Already endorsed this reel');
        return;
      }

      if (!res.ok) throw new Error('Endorse failed');

      const updated = await res.json();
      setReels((prev) =>
        prev.map((r) => (r._id === reelId ? updated : r))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setEndorsing((prev) => ({ ...prev, [reelId]: false }));
    }
  };

  const clearError = () => setError(null);

  return (
    <div className="app">
      {error && (
        <div className="error-banner" role="alert">
          {error}
          <button onClick={clearError}>Dismiss</button>
        </div>
      )}

      <nav className="filters" aria-label="Filter reels">
        <div>Player:</div>
        {players.map((p) => (
          <button
            key={p}
            aria-pressed={playerFilter === p}
            onClick={() => setPlayerFilter(p)}
          >
            {p}
          </button>
        ))}

        <div>Stage:</div>
        {stages.map((s) => (
          <button
            key={s}
            aria-pressed={stageFilter === s}
            onClick={() => setStageFilter(s)}
          >
            {s}
          </button>
        ))}
      </nav>

      <div className="reel-feed">
        {filteredReels.map((reel) => (
          <ReelCard
            key={reel._id}
            reel={reel}
            onEndorse={() => handleEndorse(null, reel._id)}
          />
        ))}
      </div>
    </div>
  );
}