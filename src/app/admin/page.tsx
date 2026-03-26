'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { 
  Users, CreditCard, Trophy, Heart, TrendingUp,
  DollarSign, BarChart3
} from 'lucide-react';

export default function AdminPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscriptions: 0,
    totalPrizePool: 0,
    totalDraws: 0,
    totalWinners: 0,
    totalCharities: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchStats = async () => {
      const [usersRes, subsRes, drawsRes, winnersRes, charitiesRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('draws').select('id, prize_pool'),
        supabase.from('winners').select('id', { count: 'exact', head: true }),
        supabase.from('charities').select('id', { count: 'exact', head: true }),
      ]);

      const totalPrize = drawsRes.data?.reduce((sum, d) => sum + Number(d.prize_pool), 0) || 0;

      setStats({
        totalUsers: usersRes.count || 0,
        activeSubscriptions: subsRes.count || 0,
        totalPrizePool: totalPrize,
        totalDraws: drawsRes.data?.length || 0,
        totalWinners: winnersRes.count || 0,
        totalCharities: charitiesRes.count || 0,
      });
      setLoading(false);
    };
    fetchStats();
  }, []);

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'var(--accent-primary)', bg: 'rgba(108,92,231,0.15)' },
    { icon: CreditCard, label: 'Active Subscriptions', value: stats.activeSubscriptions, color: 'var(--success)', bg: 'rgba(0,184,148,0.15)' },
    { icon: DollarSign, label: 'Total Prize Pool', value: `£${stats.totalPrizePool.toFixed(2)}`, color: 'var(--warning)', bg: 'rgba(253,203,110,0.15)' },
    { icon: Trophy, label: 'Total Draws', value: stats.totalDraws, color: 'var(--accent-secondary)', bg: 'rgba(162,155,254,0.15)' },
    { icon: TrendingUp, label: 'Total Winners', value: stats.totalWinners, color: 'var(--success)', bg: 'rgba(0,184,148,0.15)' },
    { icon: Heart, label: 'Partner Charities', value: stats.totalCharities, color: 'var(--error)', bg: 'rgba(255,107,107,0.15)' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin <span className="gradient-text">Dashboard</span></h1>
        <p className="page-subtitle">Platform overview and analytics</p>
      </div>

      <div className="grid-stats" style={{ marginBottom: 32 }}>
        {statCards.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: stat.bg }}>
              <stat.icon size={22} color={stat.color} />
            </div>
            <div className="stat-value">
              {loading ? <div className="skeleton" style={{ width: 60, height: 28 }} /> : stat.value}
            </div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 32, textAlign: 'center' }}>
        <BarChart3 size={48} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.3 }} />
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Analytics Dashboard</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Detailed charts and analytics will populate as the platform grows.
          Use the sidebar to manage users, charities, draws, and winners.
        </p>
      </div>
    </div>
  );
}
