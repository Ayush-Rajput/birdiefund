'use client';

import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  Zap, Heart, Trophy, Target, Shield, TrendingUp,
  ArrowRight, Star, Users, DollarSign 
} from 'lucide-react';
import { motion } from 'framer-motion';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const stagger = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

export default function HomePage() {
  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Gradient orbs */}
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '5%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,92,231,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,184,148,0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 800, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="badge badge-success" style={{ marginBottom: 24 }}>
              <Heart size={14} style={{ marginRight: 4 }} />
              EVERY SCORE COUNTS FOR CHARITY
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              fontSize: 'clamp(36px, 6vw, 68px)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: 24,
              letterSpacing: '-0.02em',
            }}
          >
            Play Golf.{' '}
            <span className="gradient-text">Win Prizes.</span>
            <br />Change Lives.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{
              fontSize: 'clamp(16px, 2vw, 20px)',
              color: 'var(--text-secondary)',
              maxWidth: 600,
              margin: '0 auto 40px',
              lineHeight: 1.7,
            }}
          >
            Submit your Stableford scores, enter monthly prize draws, and automatically 
            contribute to the charity you care about most.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link href="/auth/register" className="btn btn-primary btn-lg">
              Start Your Journey <ArrowRight size={18} />
            </Link>
            <Link href="/charities" className="btn btn-secondary btn-lg">
              Explore Charities
            </Link>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            style={{
              display: 'flex',
              gap: 48,
              justifyContent: 'center',
              marginTop: 64,
              flexWrap: 'wrap',
            }}
          >
            {[
              { icon: Users, value: '2,500+', label: 'Active Golfers' },
              { icon: DollarSign, value: '£150K+', label: 'Raised for Charity' },
              { icon: Trophy, value: '500+', label: 'Winners' },
            ].map((stat, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <stat.icon size={20} style={{ color: 'var(--accent-secondary)', marginBottom: 8 }} />
                <div style={{ fontSize: 24, fontWeight: 700 }}>{stat.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{
        padding: '80px 24px',
        maxWidth: 1200,
        margin: '0 auto',
      }}>
        <motion.div {...fadeInUp} style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>
            How <span className="gradient-text">BirdieFund</span> Works
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
            Three simple steps to play, win, and give back
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 32,
        }}>
          {[
            {
              icon: Target,
              title: 'Submit Your Scores',
              desc: 'Enter your Stableford golf scores after each round. We keep your last 5 scores automatically.',
              color: 'var(--accent-primary)',
              bg: 'rgba(108,92,231,0.1)',
            },
            {
              icon: Trophy,
              title: 'Enter Monthly Draws',
              desc: 'Your scores become your draw numbers. Match the winning numbers and win cash prizes!',
              color: 'var(--warning)',
              bg: 'rgba(253,203,110,0.1)',
            },
            {
              icon: Heart,
              title: 'Support Charity',
              desc: 'A minimum of 10% of your subscription automatically goes to your chosen charity.',
              color: 'var(--success)',
              bg: 'rgba(0,184,148,0.1)',
            },
          ].map((step, i) => (
            <motion.div
              key={i}
              {...stagger}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="card"
              style={{ padding: 32, textAlign: 'center' }}
            >
              <div style={{
                width: 64,
                height: 64,
                borderRadius: 'var(--radius-lg)',
                background: step.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <step.icon size={28} color={step.color} />
              </div>
              <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--accent-secondary)',
                marginBottom: 8,
              }}>
                STEP {i + 1}
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>{step.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: '80px 24px',
        background: 'var(--bg-secondary)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div {...fadeInUp} style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>
              Why Choose <span className="gradient-text">BirdieFund</span>?
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
              Built for golfers who want to make every round count
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
          }}>
            {[
              { icon: Shield, title: 'Secure & Transparent', desc: 'Stripe-powered payments with full transparency on contributions.' },
              { icon: TrendingUp, title: 'Growing Prize Pool', desc: 'The more members, the bigger the prizes. Plus jackpot rollover!' },
              { icon: Star, title: 'Real Impact', desc: 'Track exactly how much your subscriptions have contributed to charity.' },
              { icon: Zap, title: 'Instant Results', desc: 'Monthly draws with automatic scoring and instant winner notifications.' },
              { icon: Heart, title: 'Choose Your Cause', desc: 'Select from verified charities and change your selection anytime.' },
              { icon: Target, title: 'Fair Play', desc: 'Stableford-based scoring ensures fair competition for all handicaps.' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                {...stagger}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card"
                style={{
                  padding: 28,
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(108,92,231,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <feature.icon size={20} color="var(--accent-secondary)" />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{feature.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '100px 24px',
        textAlign: 'center',
      }}>
        <motion.div {...fadeInUp} style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>
            Ready to Make Every <span className="gradient-text">Birdie</span> Count?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
            Join thousands of golfers already making a difference. From just £9.99/month.
          </p>
          <Link href="/auth/register" className="btn btn-primary btn-lg animate-pulse-glow">
            Join BirdieFund Today <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
