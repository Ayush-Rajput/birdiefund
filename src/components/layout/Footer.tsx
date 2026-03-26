import Link from 'next/link';
import { Zap, Heart, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border)',
      padding: '48px 24px 24px',
      marginTop: 80,
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 32,
          marginBottom: 48,
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-md)',
                background: 'var(--accent-gradient)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Zap size={20} color="white" />
              </div>
              <span style={{ fontWeight: 700, fontSize: 18 }}>BirdieFund</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7 }}>
              Play golf. Win prizes. Change lives.<br />
              Every subscription supports a charity you love.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link href="/pricing" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14 }}>Pricing</Link>
              <Link href="/charities" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14 }}>Charities</Link>
              <Link href="/auth/register" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14 }}>Get Started</Link>
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Support</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>FAQ</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Terms of Service</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Privacy Policy</span>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Contact</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 14 }}>
              <Mail size={14} />
              <span>hello@birdiefund.com</span>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border)',
          paddingTop: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            © 2026 BirdieFund. All rights reserved.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
            Made with <Heart size={12} color="var(--error)" fill="var(--error)" /> for charity
          </p>
        </div>
      </div>
    </footer>
  );
}
