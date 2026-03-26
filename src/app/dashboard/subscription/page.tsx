'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { CreditCard, Calendar, CheckCircle, XCircle, ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';
import type { Subscription } from '@/types';

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    const fetchSubscription = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      setSubscription(data);
      setLoading(false);
    };
    fetchSubscription();
  }, []);

  const handleSubscribe = async (planType: 'monthly' | 'yearly') => {
    try {
      const response = await fetch('/api/subscriptions/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType }),
      });
      const { url, error } = await response.json();
      if (error) {
        addToast(error, 'error');
        return;
      }
      window.location.href = url;
    } catch {
      addToast('Error creating checkout session', 'error');
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;
    setCancelling(true);

    try {
      const response = await fetch('/api/subscriptions/cancel', {
        method: 'POST',
      });
      const { error } = await response.json();
      if (error) {
        addToast(error, 'error');
      } else {
        addToast('Subscription cancelled', 'info');
        setSubscription((prev) => prev ? { ...prev, status: 'cancelled' } : null);
      }
    } catch {
      addToast('Error cancelling subscription', 'error');
    }
    setCancelling(false);
  };

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 250, height: 32 }} />
        </div>
        <div className="skeleton" style={{ height: 200 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Subscription</h1>
        <p className="page-subtitle">Manage your BirdieFund subscription</p>
      </div>

      {subscription && subscription.status === 'active' ? (
        <div className="card" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-md)',
                  background: 'rgba(0,184,148,0.15)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircle size={24} color="var(--success)" />
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>
                    {subscription.plan_type === 'monthly' ? 'Monthly' : 'Yearly'} Plan
                  </div>
                  <span className="badge badge-success">Active</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>BILLING PERIOD</div>
                  <div style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} color="var(--text-muted)" />
                    {subscription.current_period_start && new Date(subscription.current_period_start).toLocaleDateString()} –{' '}
                    {subscription.current_period_end && new Date(subscription.current_period_end).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>AMOUNT</div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    £{subscription.plan_type === 'monthly' ? '9.99/mo' : '99.99/yr'}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="btn btn-danger btn-sm"
            >
              <XCircle size={14} />
              {cancelling ? 'Cancelling...' : 'Cancel Plan'}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="card" style={{
            marginBottom: 32,
            textAlign: 'center',
            padding: 48,
            background: 'rgba(108,92,231,0.05)',
            border: '1px solid rgba(108,92,231,0.2)',
          }}>
            <CreditCard size={48} style={{ color: 'var(--accent-secondary)', marginBottom: 16 }} />
            <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
              {subscription?.status === 'cancelled' ? 'Subscription Cancelled' : 'No Active Subscription'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              Subscribe to enter monthly draws and support your chosen charity
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
          }}>
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Monthly</h3>
              <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 4 }}>£9.99</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>per month</div>
              <button onClick={() => handleSubscribe('monthly')} className="btn btn-secondary" style={{ width: '100%' }}>
                Subscribe Monthly <ArrowRight size={16} />
              </button>
            </div>

            <div className="card gradient-border" style={{ textAlign: 'center', padding: 32, background: 'var(--bg-elevated)' }}>
              <span className="badge badge-success" style={{ marginBottom: 12 }}>Save 17%</span>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Yearly</h3>
              <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 4 }}>£99.99</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>per year</div>
              <button onClick={() => handleSubscribe('yearly')} className="btn btn-primary" style={{ width: '100%' }}>
                Subscribe Yearly <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
