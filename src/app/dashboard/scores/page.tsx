'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Target, Plus, Trash2, Calendar } from 'lucide-react';
import type { Score } from '@/types';

export default function ScoresPage() {
  const [scores, setScores] = useState<Score[]>([]);
  const [newScore, setNewScore] = useState('');
  const [playedAt, setPlayedAt] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  const fetchScores = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })
      .limit(5);

    setScores(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchScores();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const score = parseInt(newScore);
    if (score < 1 || score > 45) {
      addToast('Score must be between 1 and 45', 'error');
      return;
    }

    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('scores').insert({
      user_id: user.id,
      score,
      played_at: playedAt,
    });

    if (error) {
      addToast('Error saving score', 'error');
    } else {
      addToast('Score saved! 🏌️', 'success');
      setNewScore('');
      await fetchScores();
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('scores').delete().eq('id', id);
    if (error) {
      addToast('Error deleting score', 'error');
    } else {
      addToast('Score removed', 'info');
      await fetchScores();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Scores</h1>
        <p className="page-subtitle">Enter your Stableford scores. We keep your last 5 scores for draw entries.</p>
      </div>

      {/* Add Score Form */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} color="var(--accent-primary)" />
          Enter New Score
        </h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, minWidth: 150, marginBottom: 0 }}>
            <label className="form-label">Stableford Score (1-45)</label>
            <input
              type="number"
              className="form-input"
              placeholder="Enter score"
              min={1}
              max={45}
              value={newScore}
              onChange={(e) => setNewScore(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: 150, marginBottom: 0 }}>
            <label className="form-label">Date Played</label>
            <input
              type="date"
              className="form-input"
              value={playedAt}
              onChange={(e) => setPlayedAt(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ height: 46 }}
          >
            {submitting ? 'Saving...' : 'Add Score'}
          </button>
        </form>
      </div>

      {/* Score List */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Score History</h3>
          <span className="badge badge-info">{scores.length}/5 slots used</span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 72 }} />
            ))}
          </div>
        ) : scores.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <Target size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p style={{ fontSize: 15 }}>No scores submitted yet</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Enter your first Stableford score above</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {scores.map((score, i) => (
              <div
                key={score.id}
                className="animate-fade-in"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 20px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-gradient)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: 20, color: 'white',
                  }}>
                    {score.score}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 500 }}>
                      Stableford Points
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} />
                      {new Date(score.played_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(score.id)}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--error)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {scores.length >= 5 && (
          <p style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 'var(--radius-md)',
            background: 'rgba(253,203,110,0.1)',
            color: 'var(--warning)',
            fontSize: 13,
          }}>
            ⚠️ You have 5 scores stored. Adding a new score will replace the oldest one.
          </p>
        )}
      </div>
    </div>
  );
}
