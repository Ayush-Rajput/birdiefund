'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Trophy, Play, Send, Calendar, DollarSign } from 'lucide-react';
import type { Draw } from '@/types';

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  const fetchDraws = async () => {
    const { data } = await supabase.from('draws').select('*').order('draw_date', { ascending: false });
    setDraws(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDraws(); }, []);

  const handleRunDraw = async () => {
    setRunning(true);
    try {
      const res = await fetch('/api/admin/draws/run', { method: 'POST' });
      const data = await res.json();
      if (data.error) {
        addToast(data.error, 'error');
      } else {
        addToast(`Draw created! Numbers: ${data.draw.numbers.join(', ')}`, 'success');
        fetchDraws();
      }
    } catch {
      addToast('Error running draw', 'error');
    }
    setRunning(false);
  };

  const handlePublish = async (drawId: string) => {
    setPublishing(drawId);
    try {
      const res = await fetch('/api/admin/draws/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId }),
      });
      const data = await res.json();
      if (data.error) {
        addToast(data.error, 'error');
      } else {
        addToast('Draw published! Winners determined.', 'success');
        fetchDraws();
      }
    } catch {
      addToast('Error publishing draw', 'error');
    }
    setPublishing(null);
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Draw Management</h1>
          <p className="page-subtitle">Run simulations and publish draw results</p>
        </div>
        <button onClick={handleRunDraw} disabled={running} className="btn btn-primary">
          <Play size={16} /> {running ? 'Running...' : 'Run New Draw'}
        </button>
      </div>

      {/* Draws List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 140 }} />
          ))}
        </div>
      ) : draws.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Trophy size={48} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: 16 }} />
          <p style={{ fontSize: 16 }}>No draws yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Click &quot;Run New Draw&quot; to generate the first draw</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {draws.map((draw) => (
            <div key={draw.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Calendar size={14} color="var(--text-muted)" />
                    <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                      {new Date(draw.draw_date).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </span>
                    <span className={`badge ${draw.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {draw.status}
                    </span>
                  </div>

                  {/* Numbers */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    {draw.numbers.map((num, i) => (
                      <div key={i} style={{
                        width: 48, height: 48, borderRadius: 'var(--radius-md)',
                        background: 'var(--accent-gradient)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontWeight: 800, fontSize: 18, color: 'white',
                      }}>
                        {num}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 24, fontSize: 14 }}>
                    <span>
                      <DollarSign size={14} style={{ verticalAlign: 'middle' }} />
                      Prize Pool: <strong>£{Number(draw.prize_pool).toFixed(2)}</strong>
                    </span>
                    <span>
                      Jackpot Rollover: <strong>£{Number(draw.jackpot_rollover).toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                {draw.status === 'pending' && (
                  <button
                    onClick={() => handlePublish(draw.id)}
                    disabled={publishing === draw.id}
                    className="btn btn-success"
                  >
                    <Send size={16} />
                    {publishing === draw.id ? 'Publishing...' : 'Publish Results'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
