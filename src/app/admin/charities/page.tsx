'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToastStore } from '@/lib/store';
import { Heart, Plus, Edit, Trash2, X, Save } from 'lucide-react';
import type { Charity } from '@/types';

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Charity | null>(null);
  const [form, setForm] = useState({
    name: '', description: '', image_url: '', website: '', category: 'general',
  });
  const supabase = createClient();
  const addToast = useToastStore((s) => s.addToast);

  const fetchCharities = async () => {
    const { data } = await supabase.from('charities').select('*').order('name');
    setCharities(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCharities(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const { error } = await supabase
        .from('charities')
        .update(form)
        .eq('id', editing.id);
      if (error) addToast('Error updating charity', 'error');
      else addToast('Charity updated!', 'success');
    } else {
      const { error } = await supabase.from('charities').insert(form);
      if (error) addToast('Error creating charity', 'error');
      else addToast('Charity created!', 'success');
    }
    setShowForm(false);
    setEditing(null);
    setForm({ name: '', description: '', image_url: '', website: '', category: 'general' });
    fetchCharities();
  };

  const handleEdit = (charity: Charity) => {
    setEditing(charity);
    setForm({
      name: charity.name,
      description: charity.description,
      image_url: charity.image_url,
      website: charity.website,
      category: charity.category,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this charity?')) return;
    const { error } = await supabase.from('charities').delete().eq('id', id);
    if (error) addToast('Error deleting charity', 'error');
    else {
      addToast('Charity deleted', 'info');
      fetchCharities();
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase.from('charities').update({ is_active: !isActive }).eq('id', id);
    fetchCharities();
    addToast(`Charity ${!isActive ? 'activated' : 'deactivated'}`, 'info');
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Charity Management</h1>
          <p className="page-subtitle">Add, edit, and manage partner charities</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditing(null); setForm({ name: '', description: '', image_url: '', website: '', category: 'general' }); }} className="btn btn-primary">
          {showForm ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Add Charity</>}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
            {editing ? 'Edit Charity' : 'New Charity'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['general', 'education', 'environment', 'health', 'children', 'community'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input className="form-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Website</label>
              <input className="form-input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> {editing ? 'Update' : 'Create'} Charity
          </button>
        </form>
      )}

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Charity</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}><td colSpan={4}><div className="skeleton" style={{ height: 20 }} /></td></tr>
              ))
            ) : (
              charities.map((charity) => (
                <tr key={charity.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 'var(--radius-md)',
                        background: `url(${charity.image_url}) center/cover`,
                        flexShrink: 0,
                      }} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{charity.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {charity.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{charity.category}</span></td>
                  <td>
                    <button
                      onClick={() => toggleActive(charity.id, charity.is_active)}
                      className={`badge ${charity.is_active ? 'badge-success' : 'badge-error'}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                    >
                      {charity.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button onClick={() => handleEdit(charity)} className="btn btn-ghost btn-sm"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(charity.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--error)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
