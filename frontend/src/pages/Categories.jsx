import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import TypeToggle from '../components/TypeToggle';
import EmptyState from '../components/EmptyState';
import { gradientButtonStyle, inputStyle, focusBorder, blurBorder } from '../styles/shared';

const ICONS = ['💰','💼','💻','🍔','🚗','🛍️','📄','🏥','🎬','📚','✈️','🏠','🎮','🍕','☕','🏋️','💊','🎵','🎓','🍎'];
const COLORS = ['#6366f1','#10b981','#3b82f6','#ec4899','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#f97316','#06b6d4'];

function CategoryForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    type: initial?.type || 'expense',
    color: initial?.color || '#6366f1',
    icon: initial?.icon || '💰',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (initial) { await api.put(`/categories/${initial.id}`, form); toast.success('Updated'); }
      else { await api.post('/categories', form); toast.success('Category created'); }
      onSave();
    } catch { toast.error('Failed to save'); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <TypeToggle value={form.type} onChange={(t) => setForm({ ...form, type: t })} disabled={!!initial} />

      <input required placeholder="Category name" value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })}
        style={{ ...inputStyle, padding: '12px 14px', marginBottom: '20px' }}
        onFocus={focusBorder}
        onBlur={blurBorder} />

      <p style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pick an Icon</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
        {ICONS.map(ic => (
          <button key={ic} type="button" onClick={() => setForm({ ...form, icon: ic })}
            style={{
              width: '38px', height: '38px', borderRadius: '10px', border: 'none',
              fontSize: '18px', cursor: 'pointer', transition: 'all 0.15s',
              background: form.icon === ic ? '#ede9fe' : '#f8fafc',
              outline: form.icon === ic ? '2px solid #6366f1' : '2px solid transparent',
            }}>{ic}</button>
        ))}
      </div>

      <p style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pick a Color</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
        {COLORS.map(c => (
          <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
            style={{
              width: '32px', height: '32px', borderRadius: '50%', border: 'none',
              background: c, cursor: 'pointer',
              outline: form.color === c ? `3px solid ${c}` : '3px solid transparent',
              outlineOffset: '2px', transition: 'all 0.15s',
            }} />
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="button" onClick={onClose} style={{
          flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
          background: 'white', cursor: 'pointer', color: '#64748b', fontWeight: '600', fontSize: '14px',
        }}>Cancel</button>
        <button type="submit" style={{ ...gradientButtonStyle, flex: 1, padding: '12px', fontSize: '14px' }}>
          {initial ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
}

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [activeTab, setActiveTab] = useState('expense');

  const fetch = async () => {
    try { const res = await api.get('/categories'); setCategories(res.data); } catch {}
  };
  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try { await api.delete(`/categories/${id}`); toast.success('Deleted'); fetch(); }
    catch { toast.error('Failed'); }
  };

  const filtered = categories.filter(c => c.type === activeTab);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>Categories</h1>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '2px' }}>Organize your transactions</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }}
          style={{ ...gradientButtonStyle, display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 20px', fontSize: '14px' }}>
          <Plus size={16} /> New Category
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['expense', 'income'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{
              padding: '10px 24px', borderRadius: '12px', border: 'none', cursor: 'pointer',
              fontWeight: '700', fontSize: '14px', transition: 'all 0.15s',
              background: activeTab === t ? (t === 'expense' ? '#f43f5e' : '#10b981') : 'white',
              color: activeTab === t ? 'white' : '#64748b',
              boxShadow: activeTab === t ? '0 4px 12px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.06)',
            }}>
            {t === 'expense' ? '↓ Expenses' : '↑ Income'}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
        {filtered.map(cat => (
          <div key={cat.id} style={{
            background: 'white', borderRadius: '18px', padding: '18px',
            border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            transition: 'box-shadow 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '14px',
                background: cat.color + '18', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '22px',
                border: `1.5px solid ${cat.color}30`,
              }}>{cat.icon}</div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{cat.name}</p>
                <p style={{ fontSize: '12px', color: cat.color, fontWeight: '600', textTransform: 'capitalize' }}>{cat.type}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => { setEditing(cat); setShowModal(true); }} style={{
                background: '#f8fafc', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
              }}>
                <Pencil size={14} color="#64748b" />
              </button>
              <button onClick={() => handleDelete(cat.id)} style={{
                background: '#fff1f2', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
              }}>
                <Trash2 size={14} color="#f43f5e" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1/-1', background: 'white', borderRadius: '20px' }}>
            <EmptyState icon="🗂️" title={`No ${activeTab} categories yet`} />
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Category' : 'New Category'} onClose={() => setShowModal(false)}>
          <CategoryForm initial={editing} onSave={() => { setShowModal(false); fetch(); }} onClose={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  );
}
