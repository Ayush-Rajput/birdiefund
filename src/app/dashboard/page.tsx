'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Trophy, Target, Heart, CreditCard, TrendingUp, Calendar } from 'lucide-react';
import type { Profile, Subscription, Score, Winner, Charity } from '@/types';

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [winnings, setWinnings] = useState<Winner[]>([]);
  const [charity, setCharity] = useState<Charity | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, subRes, scoresRes, winRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('subscriptions').select('*').eq('user_id', user.id).eq('status', 'active').single(),
        supabase.from('scores').select('*').eq('user_id', user.id).order('played_at', { ascending: false }).limit(5),
        supabase.from('winners').select('*').eq('user_id', user.id),
      ]);

      setProfile(profileRes.data);
      setSubscription(subRes.data);
      setScores(scoresRes.data || []);
      setWinnings(winRes.data || []);

      if (profileRes.data?.charity_id) {
        const { data: charityData } = await supabase
          .from('charities')
          .select('*')
          .eq('id', profileRes.data.charity_id)
          .single();
        setCharity(charityData);
      }

      setLoading(false);
    };
    fetchData();
  }, []);

  const totalWinnings = winnings.reduce((sum, w) => sum + Number(w.prize_amount), 0);
  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
    : 0;

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 300, height: 32 }} />
          <div className="skeleton" style={{ width: 200, height: 20, marginTop: 8 }} />
        </div>
        <div className="grid-stats" style={{ marginBottom: 32 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 120 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Welcome back, <span className="gradient-text">{profile?.full_name || 'Golfer'}</span>
        </h1>
        <p className="page-subtitle">Here&apos;s your dashboard overview</p>
      </div>

      {/* Stats */}
      <div className="grid-stats" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108,92,231,0.15)' }}>
            <CreditCard size={22} color="var(--accent-primary)" />
          </div>
          <div className="stat-value" style={{ color: subscription ? 'var(--success)' : 'var(--error)' }}>
            {subscription ? 'Active' : 'Inactive'}
          </div>
          <div className="stat-label">Subscription</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0,184,148,0.15)' }}>
            <Target size={22} color="var(--success)" />
          </div>
          <div className="stat-value">{avgScore || '—'}</div>
          <div className="stat-label">Average Score ({scores.length} rounds)</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(253,203,110,0.15)' }}>
            <Trophy size={22} color="var(--warning)" />
          </div>
          <div className="stat-value">£{totalWinnings.toFixed(2)}</div>
          <div className="stat-label">Total Winnings</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0,184,148,0.15)' }}>
            <Heart size={22} color="var(--success)" />
          </div>
          <div className="stat-value">{profile?.charity_contribution_pct || 10}%</div>
          <div className="stat-label">Charity Contribution</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Scores */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Recent Scores</h3>
            <span className="badge badge-info">{scores.length}/5 slots</span>
          </div>
          {scores.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: 24 }}>
              No scores yet. Enter your first round!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {scores.map((score) => (
                <div key={score.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 'var(--radius-md)',
                      background: 'rgba(108,92,231,0.15)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 16, color: 'var(--accent-secondary)',
                    }}>
                      {score.score}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>Stableford Points</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {new Date(score.played_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Charity Info */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Your Charity</h3>
          {charity ? (
            <div>
              <div style={{
                height: 120,
                borderRadius: 'var(--radius-md)',
                background: `url(${charity.image_url}) center/cover`,
                marginBottom: 16,
              }} />
              <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{charity.name}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                {charity.description}
              </p>
              <div style={{
                padding: 12,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(0,184,148,0.1)',
                fontSize: 14,
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <Heart size={16} />
                Contributing {profile?.charity_contribution_pct}% of your subscription
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
              <Heart size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p style={{ fontSize: 14 }}>No charity selected yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
