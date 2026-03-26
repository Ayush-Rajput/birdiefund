'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Award, Upload, CheckCircle, Clock, XCircle, DollarSign } from 'lucide-react';
import type { Winner } from '@/types';

export default function WinningsPage() {
  const [winnings, setWinnings] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    const fetchWinnings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('winners')
        .select('*, draws(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setWinnings(data || []);
      setLoading(false);
    };
    fetchWinnings();
  }, []);

  const handleUploadProof = async (winnerId: string, file: File) => {
    setUploading(winnerId);
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${winnerId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('proofs')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      addToast('Error uploading proof', 'error');
      setUploading(null);
      return;
    }

    const { data: urlData } = supabase.storage.from('proofs').getPublicUrl(fileName);

    const { error: updateError } = await supabase
      .from('winners')
      .update({ proof_image_url: urlData.publicUrl })
      .eq('id', winnerId);

    if (updateError) {
      addToast('Error saving proof', 'error');
    } else {
      addToast('Proof uploaded successfully!', 'success');
      setWinnings((prev) =>
        prev.map((w) =>
          w.id === winnerId ? { ...w, proof_image_url: urlData.publicUrl } : w
        )
      );
    }
    setUploading(null);
  };

  const statusIcons = {
    pending: <Clock size={16} color="var(--warning)" />,
    approved: <CheckCircle size={16} color="var(--success)" />,
    rejected: <XCircle size={16} color="var(--error)" />,
  };

  const totalWinnings = winnings.reduce((sum, w) => sum + Number(w.prize_amount), 0);
  const pendingWinnings = winnings.filter((w) => w.payment_status === 'pending')
    .reduce((sum, w) => sum + Number(w.prize_amount), 0);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 200, height: 32 }} />
        </div>
        <div className="grid-stats" style={{ marginBottom: 32 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 100 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Winnings</h1>
        <p className="page-subtitle">Track your prizes and upload verification proof</p>
      </div>

      {/* Stats */}
      <div className="grid-stats" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(253,203,110,0.15)' }}>
            <Award size={22} color="var(--warning)" />
          </div>
          <div className="stat-value">£{totalWinnings.toFixed(2)}</div>
          <div className="stat-label">Total Won</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108,92,231,0.15)' }}>
            <Clock size={22} color="var(--accent-primary)" />
          </div>
          <div className="stat-value">£{pendingWinnings.toFixed(2)}</div>
          <div className="stat-label">Pending Payment</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0,184,148,0.15)' }}>
            <Trophy size={22} color="var(--success)" />
          </div>
          <div className="stat-value">{winnings.length}</div>
          <div className="stat-label">Times Won</div>
        </div>
      </div>

      {/* Winnings List */}
      {winnings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Award size={56} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.3 }} />
          <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>No winnings yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Keep entering your scores and participating in draws!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {winnings.map((win) => (
            <div key={win.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 4, color: 'var(--success)' }}>
                    £{Number(win.prize_amount).toFixed(2)}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    {win.match_count}-number match
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className={`badge badge-${win.verification_status === 'approved' ? 'success' : win.verification_status === 'rejected' ? 'error' : 'warning'}`}>
                      {statusIcons[win.verification_status]} {win.verification_status}
                    </span>
                    <span className={`badge ${win.payment_status === 'paid' ? 'badge-success' : 'badge-info'}`}>
                      <DollarSign size={12} /> {win.payment_status}
                    </span>
                  </div>
                </div>

                <div>
                  {win.proof_image_url ? (
                    <div style={{
                      width: 80, height: 80, borderRadius: 'var(--radius-md)',
                      background: `url(${win.proof_image_url}) center/cover`,
                      border: '2px solid var(--success)',
                    }} />
                  ) : (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadProof(win.id, file);
                        }}
                      />
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading === win.id}
                      >
                        <Upload size={14} />
                        {uploading === win.id ? 'Uploading...' : 'Upload Proof'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Trophy({ size, color, style }: { size: number; color: string; style?: React.CSSProperties }) {
  return <Award size={size} color={color} style={style} />;
}
