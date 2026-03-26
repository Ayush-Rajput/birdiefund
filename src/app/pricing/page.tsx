'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { Check, Star, Zap, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PricingPage() {
  const plans = [
    {
      name: 'Monthly',
      price: '9.99',
      interval: '/month',
      features: [
        'Enter unlimited scores',
        'Monthly prize draw entry',
        'Choose your charity',
        'Personal dashboard',
        'Winner verification',
        'Score history tracking',
      ],
      popular: false,
      cta: 'Start Monthly',
    },
    {
      name: 'Yearly',
      price: '99.99',
      interval: '/year',
      savings: 'Save 17%',
      features: [
        'Everything in Monthly',
        '2 months free',
        'Priority support',
        'Early draw results',
        'Exclusive yearly prizes',
        'Annual charity report',
      ],
      popular: true,
      cta: 'Start Yearly',
    },
  ];

  return (
    <div>
      <Navbar />
      
      <section style={{
        minHeight: '100vh',
        padding: '140px 24px 80px',
        maxWidth: 1000,
        margin: '0 auto',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          <h1 style={{ fontSize: 44, fontWeight: 800, marginBottom: 16 }}>
            Simple, <span className="gradient-text">Transparent</span> Pricing
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Every subscription supports charity. Choose the plan that works for you.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 32,
          maxWidth: 720,
          margin: '0 auto',
        }}>
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className={plan.popular ? 'card gradient-border' : 'card'}
              style={{
                padding: 36,
                position: 'relative',
                background: plan.popular ? 'var(--bg-elevated)' : 'var(--bg-card)',
              }}
            >
              {plan.popular && (
                <div style={{
                  position: 'absolute',
                  top: -12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '6px 16px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--accent-gradient)',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'white',
                }}>
                  <Star size={12} /> MOST POPULAR
                </div>
              )}

              {plan.savings && (
                <span className="badge badge-success" style={{ marginBottom: 16 }}>{plan.savings}</span>
              )}

              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{plan.name}</h3>
              <div style={{ marginBottom: 24 }}>
                <span style={{ fontSize: 48, fontWeight: 800 }}>£{plan.price}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 16 }}>{plan.interval}</span>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, marginBottom: 32 }}>
                {plan.features.map((feature, j) => (
                  <li key={j} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 0',
                    fontSize: 14,
                    color: 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <Check size={16} color="var(--success)" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/auth/register"
                className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} btn-lg`}
                style={{ width: '100%' }}
              >
                {plan.cta} <ArrowRight size={16} />
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            textAlign: 'center',
            marginTop: 48,
            padding: 24,
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(0,184,148,0.08)',
            border: '1px solid rgba(0,184,148,0.2)',
          }}
        >
          <p style={{ color: 'var(--success-light)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Zap size={16} />
            A minimum of 10% of every subscription goes directly to your chosen charity
          </p>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
