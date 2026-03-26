'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Target, Heart, Trophy, Award,
  CreditCard, Zap, Users, BarChart3, Settings,
  ChevronLeft, Menu,
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  isAdmin?: boolean;
}

export default function Sidebar({ isAdmin = false }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const userLinks = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/dashboard/scores', icon: Target, label: 'My Scores' },
    { href: '/dashboard/charity', icon: Heart, label: 'My Charity' },
    { href: '/dashboard/draws', icon: Trophy, label: 'Draws' },
    { href: '/dashboard/winnings', icon: Award, label: 'Winnings' },
    { href: '/dashboard/subscription', icon: CreditCard, label: 'Subscription' },
  ];

  const adminLinks = [
    { href: '/admin', icon: BarChart3, label: 'Analytics' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/charities', icon: Heart, label: 'Charities' },
    { href: '/admin/draws', icon: Trophy, label: 'Draws' },
    { href: '/admin/winners', icon: Award, label: 'Winners' },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const sidebarContent = (
    <>
      {/* Logo */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: '0 4px',
        marginBottom: 32,
      }}>
        <Link href="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          textDecoration: 'none',
          color: 'var(--text-primary)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-md)',
            background: 'var(--accent-gradient)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Zap size={20} color="white" />
          </div>
          {!collapsed && <span style={{ fontWeight: 700, fontSize: 18 }}>BirdieFund</span>}
        </Link>
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="collapse-btn"
            style={{
              background: 'none', border: 'none',
              color: 'var(--text-muted)', cursor: 'pointer',
              padding: 4, display: 'flex',
            }}
          >
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: collapsed ? '12px' : '10px 16px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(108, 92, 231, 0.15)' : 'transparent',
                transition: 'all 0.2s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
            >
              <link.icon size={20} style={{
                color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                flexShrink: 0,
              }} />
              {!collapsed && link.label}
            </Link>
          );
        })}
      </div>

      {/* Admin toggle for user sidebar */}
      {!isAdmin && (
        <div style={{ marginTop: 'auto', paddingTop: 24, borderTop: '1px solid var(--border)' }}>
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: collapsed ? '12px' : '10px 16px',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
              fontSize: 14,
              color: 'var(--text-muted)',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            <Settings size={20} style={{ flexShrink: 0 }} />
            {!collapsed && 'Back to Site'}
          </Link>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="sidebar-mobile-toggle"
        style={{
          display: 'none',
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 31,
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Menu size={20} />
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 29,
          }}
        />
      )}

      {/* Sidebar */}
      <div
        className={`dashboard-sidebar ${mobileOpen ? 'open' : ''}`}
        style={{
          width: collapsed ? 72 : 260,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            style={{
              background: 'none', border: 'none',
              color: 'var(--text-muted)', cursor: 'pointer',
              padding: '8px 0', display: 'flex', justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <Menu size={18} />
          </button>
        )}
        {sidebarContent}
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .sidebar-mobile-toggle { display: flex !important; }
          .collapse-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}
