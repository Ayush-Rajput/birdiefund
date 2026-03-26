'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Search, ExternalLink, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Charity } from '@/types';

export default function CharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchCharities = async () => {
      const { data } = await supabase
        .from('charities')
        .select('*')
        .eq('is_active', true)
        .order('name');
      if (data) setCharities(data);
      setLoading(false);
    };
    fetchCharities();
  }, []);

  const categories = ['all', ...new Set(charities.map((c) => c.category))];

  const filtered = charities.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || c.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <Navbar />

      <section style={{
        padding: '140px 24px 80px',
        maxWidth: 1200,
        margin: '0 auto',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <h1 style={{ fontSize: 44, fontWeight: 800, marginBottom: 16 }}>
            Our <span className="gradient-text">Partner Charities</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Choose the cause you want to support with every subscription payment
          </p>
        </motion.div>

        {/* Search and Filter */}
        <div style={{
          display: 'flex',
          gap: 16,
          marginBottom: 32,
          flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: 250, position: 'relative' }}>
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
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textTransform: 'capitalize' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Charity Grid */}
        {loading ? (
          <div className="grid-cards">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 320, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : (
          <div className="grid-cards">
            {filtered.map((charity, i) => (
              <motion.div
                key={charity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <div style={{
                  height: 180,
                  background: `url(${charity.image_url}) center/cover`,
                  position: 'relative',
                }}>
                  <div style={{
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
                  }}>
                    <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                      {charity.category}
                    </span>
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{charity.name}</h3>
                  <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: 14,
                    lineHeight: 1.6,
                    marginBottom: 16,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {charity.description}
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <a
                      href={charity.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      <ExternalLink size={14} /> Visit
                    </a>
                    <span className="btn btn-sm" style={{
                      background: 'rgba(0,184,148,0.1)',
                      color: 'var(--success)',
                      border: 'none',
                      cursor: 'default',
                    }}>
                      <Heart size={14} /> Supporting
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            No charities found matching your search
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
