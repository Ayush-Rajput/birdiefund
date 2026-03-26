'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Heart, Search, Check, ExternalLink } from 'lucide-react';
import type { Charity, Profile } from '@/types';

export default function CharityPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [search, setSearch] = useState('');
  const [contributionPct, setContributionPct] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, charitiesRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('charities').select('*').eq('is_active', true).order('name'),
      ]);

      setProfile(profileRes.data);
      setCharities(charitiesRes.data || []);
      if (profileRes.data) {
        setContributionPct(profileRes.data.charity_contribution_pct);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSelectCharity = async (charityId: string) => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update({ charity_id: charityId })
      .eq('id', user.id);

    if (error) {
      addToast('Error updating charity', 'error');
    } else {
      setProfile((prev) => prev ? { ...prev, charity_id: charityId } : null);
      addToast('Charity updated! ❤️', 'success');
    }
    setSaving(false);
  };

  const handleUpdateContribution = async () => {
    if (contributionPct < 10 || contributionPct > 100) {
      addToast('Contribution must be between 10% and 100%', 'error');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update({ charity_contribution_pct: contributionPct })
      .eq('id', user.id);

    if (error) {
      addToast('Error updating contribution', 'error');
    } else {
      addToast(`Contribution set to ${contributionPct}%!`, 'success');
    }
  };

  const filtered = charities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 200, height: 32 }} />
        </div>
        <div className="grid-cards">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 200 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Charity</h1>
        <p className="page-subtitle">Choose and manage your charity contribution</p>
      </div>

      {/* Contribution Slider */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Heart size={18} color="var(--success)" />
          Contribution Percentage
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
          Set the percentage of your subscription that goes to your chosen charity (minimum 10%)
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <input
            type="range"
            min={10}
            max={100}
            value={contributionPct}
            onChange={(e) => setContributionPct(parseInt(e.target.value))}
            style={{ flex: 1, accentColor: 'var(--success)' }}
          />
          <span style={{
            fontSize: 24, fontWeight: 700, color: 'var(--success)',
            minWidth: 60, textAlign: 'right',
          }}>
            {contributionPct}%
          </span>
          <button onClick={handleUpdateContribution} className="btn btn-success btn-sm">
            Save
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={18} style={{
          position: 'absolute', left: 14, top: '50%',
          transform: 'translateY(-50%)', color: 'var(--text-muted)',
        }} />
        <input
          type="text"
          className="form-input"
          placeholder="Search charities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: 42 }}
        />
      </div>

      {/* Charity Grid */}
      <div className="grid-cards">
        {filtered.map((charity) => {
          const isSelected = profile?.charity_id === charity.id;
          return (
            <div
              key={charity.id}
              className="card"
              style={{
                padding: 0,
                overflow: 'hidden',
                border: isSelected ? '2px solid var(--success)' : '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onClick={() => handleSelectCharity(charity.id)}
            >
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                }}>
                  <Check size={16} color="white" />
                </div>
              )}
              <div style={{
                height: 140,
                background: `url(${charity.image_url}) center/cover`,
                position: 'relative',
              }} />
              <div style={{ padding: 20, position: 'relative' }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{charity.name}</h3>
                <p style={{
                  color: 'var(--text-secondary)', fontSize: 13,
                  lineHeight: 1.5, marginBottom: 12,
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {charity.description}
                </p>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                    {charity.category}
                  </span>
                  {isSelected && (
                    <span className="badge badge-success">Selected</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
