'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Trophy, Calendar, Hash } from 'lucide-react';
import type { Draw, DrawEntry, Score } from '@/types';

export default function DrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [entries, setEntries] = useState<DrawEntry[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [drawsRes, entriesRes, scoresRes] = await Promise.all([
        supabase.from('draws').select('*').eq('status', 'published').order('draw_date', { ascending: false }),
        supabase.from('draw_entries').select('*').eq('user_id', user.id),
        supabase.from('scores').select('*').eq('user_id', user.id).order('played_at', { ascending: false }).limit(5),
      ]);

      setDraws(drawsRes.data || []);
      setEntries(entriesRes.data || []);
      setScores(scoresRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getMatchCount = (drawNumbers: number[], userScores: number[]) => {
    return drawNumbers.filter((n) => userScores.includes(n)).length;
  };

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 200, height: 32 }} />
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 120, marginBottom: 16 }} />
        ))}
      </div>
    );
  }

  const myScoreValues = scores.map((s) => s.score);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Monthly Draws</h1>
        <p className="page-subtitle">View draw results and check your matches</p>
      </div>

      {/* Current Scores */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Your Draw Numbers</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>
          Your last 5 scores are your draw entry numbers
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {myScoreValues.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              No scores yet. Submit scores to enter draws!
            </p>
          ) : (
            myScoreValues.map((score, i) => (
              <div key={i} style={{
                width: 56, height: 56, borderRadius: 'var(--radius-md)',
                background: 'var(--accent-gradient)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 20, color: 'white',
              }}>
                {score}
              </div>
            ))
          )}
          {[...Array(Math.max(0, 5 - myScoreValues.length))].map((_, i) => (
            <div key={`empty-${i}`} style={{
              width: 56, height: 56, borderRadius: 'var(--radius-md)',
              background: 'var(--bg-secondary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 20, color: 'var(--text-muted)',
              border: '2px dashed var(--border)',
            }}>
              ?
            </div>
          ))}
        </div>
      </div>

      {/* Draw Results */}
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Past Draws</h3>
      {draws.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Trophy size={48} style={{ color: 'var(--text-muted)', marginBottom: 12, opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)' }}>No draws published yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {draws.map((draw) => {
            const entry = entries.find((e) => e.draw_id === draw.id);
            const matchCount = entry ? getMatchCount(draw.numbers, entry.scores) : getMatchCount(draw.numbers, myScoreValues);

            return (
              <div key={draw.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Calendar size={14} color="var(--text-muted)" />
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {new Date(draw.draw_date).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>
                      Prize Pool: <span style={{ color: 'var(--success)' }}>£{Number(draw.prize_pool).toFixed(2)}</span>
                    </div>
                  </div>
                  {matchCount >= 3 ? (
                    <span className="badge badge-success">🎉 {matchCount} matches!</span>
                  ) : (
                    <span className="badge badge-info">{matchCount} matches</span>
                  )}
                </div>

                {/* Winning numbers */}
                <div style={{ marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>WINNING NUMBERS</span>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    {draw.numbers.map((num, i) => {
                      const isMatch = myScoreValues.includes(num);
                      return (
                        <div key={i} style={{
                          width: 44, height: 44, borderRadius: 'var(--radius-md)',
                          background: isMatch ? 'var(--success-gradient)' : 'var(--bg-secondary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 16,
                          color: isMatch ? 'white' : 'var(--text-secondary)',
                          border: isMatch ? 'none' : '1px solid var(--border)',
                        }}>
                          {num}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
