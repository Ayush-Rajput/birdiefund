'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Award, CheckCircle, XCircle, Eye, DollarSign } from 'lucide-react';
import type { Winner } from '@/types';

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  const fetchWinners = async () => {
    const { data } = await supabase
      .from('winners')
      .select('*, profiles(full_name, email), draws(draw_date, numbers)')
      .order('created_at', { ascending: false });
    setWinners(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchWinners(); }, []);

  const handleVerify = async (winnerId: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('winners')
      .update({ verification_status: status })
      .eq('id', winnerId);

    if (error) {
      addToast('Error updating verification', 'error');
    } else {
      addToast(`Winner ${status}`, status === 'approved' ? 'success' : 'info');
      fetchWinners();
    }
  };

  const handleMarkPaid = async (winnerId: string) => {
    const { error } = await supabase
      .from('winners')
      .update({ payment_status: 'paid' })
      .eq('id', winnerId);

    if (!error) {
      // Create payment record
      const winner = winners.find((w) => w.id === winnerId);
      if (winner) {
        await supabase.from('payments').insert({
          winner_id: winnerId,
          amount: winner.prize_amount,
          status: 'paid',
          paid_at: new Date().toISOString(),
        });
      }
      addToast('Marked as paid', 'success');
      fetchWinners();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Winner Verification</h1>
        <p className="page-subtitle">Review proofs and manage winner payouts</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 120 }} />
          ))}
        </div>
      ) : winners.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Award size={48} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: 16 }} />
          <p>No winners to review</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Winner</th>
                <th>Draw Date</th>
                <th>Matches</th>
                <th>Prize</th>
                <th>Proof</th>
                <th>Verification</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {winners.map((w) => (
                <tr key={w.id}>
                  <td>
                    <div>
                      <div style={{ fontWeight: 500 }}>{w.profiles?.full_name || 'Unknown'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{w.profiles?.email}</div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {w.draws?.draw_date && new Date(w.draws.draw_date).toLocaleDateString()}
                  </td>
                  <td>
                    <span className="badge badge-info">{w.match_count} matches</span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--success)' }}>
                    £{Number(w.prize_amount).toFixed(2)}
                  </td>
                  <td>
                    {w.proof_image_url ? (
                      <a href={w.proof_image_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                        <Eye size={14} /> View
                      </a>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No proof</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge badge-${w.verification_status === 'approved' ? 'success' : w.verification_status === 'rejected' ? 'error' : 'warning'}`}>
                      {w.verification_status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${w.payment_status === 'paid' ? 'badge-success' : 'badge-info'}`}>
                      {w.payment_status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {w.verification_status === 'pending' && (
                        <>
                          <button onClick={() => handleVerify(w.id, 'approved')} className="btn btn-sm" style={{ background: 'rgba(0,184,148,0.15)', color: 'var(--success)', border: 'none' }}>
                            <CheckCircle size={14} />
                          </button>
                          <button onClick={() => handleVerify(w.id, 'rejected')} className="btn btn-sm" style={{ background: 'rgba(255,107,107,0.15)', color: 'var(--error)', border: 'none' }}>
                            <XCircle size={14} />
                          </button>
                        </>
                      )}
                      {w.verification_status === 'approved' && w.payment_status === 'pending' && (
                        <button onClick={() => handleMarkPaid(w.id)} className="btn btn-success btn-sm">
                          <DollarSign size={14} /> Pay
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
