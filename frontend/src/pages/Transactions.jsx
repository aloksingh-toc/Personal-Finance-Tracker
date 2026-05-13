import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const cardStyle = {
  background: 'white', borderRadius: '20px', padding: '24px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)',
};

const inputStyle = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid #e2e8f0', borderRadius: '12px',
  fontSize: '14px', color: '#0f172a', outline: 'none',
  background: '#f8fafc', boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)',
    }}>
      <div style={{
        background: 'white', borderRadius: '24px', width: '100%', maxWidth: '440px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px', borderBottom: '1px solid #f1f5f9',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{title}</h3>
          <button onClick={onClose} style={{
            background: '#f1f5f9', border: 'none', cursor: 'pointer',
            borderRadius: '8px', padding: '6px', display: 'flex', alignItems: 'center',
          }}>
            <X size={16} color="#64748b" />
          </button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
}

function TransactionForm({ initial, categories, onSave, onClose }) {
  const now = new Date();
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount || '',
    type: initial?.type || 'expense',
    date: initial?.date ? initial.date.slice(0, 10) : now.toISOString().slice(0, 10),
    note: initial?.note || '',
    categoryId: initial?.categoryId || '',
  });

  const filteredCats = categories.filter(c => c.type === form.type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.categoryId) { toast.error('Select a category'); return; }
    try {
      if (initial) {
        await api.put(`/transactions/${initial.id}`, form);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', form);
        toast.success('Transaction added');
      }
      onSave();
    } catch { toast.error('Something went wrong'); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Type toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: '#f8fafc', borderRadius: '14px', padding: '4px' }}>
        {['expense', 'income'].map(t => (
          <button key={t} type="button"
            onClick={() => setForm({ ...form, type: t, categoryId: '' })}
            style={{
              flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer',
              fontWeight: '700', fontSize: '13px', transition: 'all 0.15s',
              background: form.type === t ? (t === 'expense' ? '#f43f5e' : '#10b981') : 'transparent',
              color: form.type === t ? 'white' : '#94a3b8',
            }}>
            {t === 'expense' ? '↓ Expense' : '↑ Income'}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <input required placeholder="Title (e.g. Grocery, Salary)" value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'} />

        <input required type="number" min="0" step="0.01" placeholder="Amount (₹)"
          value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'} />

        <select required value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
          style={{ ...inputStyle, cursor: 'pointer' }}>
          <option value="">Select category</option>
          {filteredCats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>

        <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'} />

        <textarea placeholder="Note (optional)" value={form.note} rows={2}
          onChange={e => setForm({ ...form, note: e.target.value })}
          style={{ ...inputStyle, resize: 'none' }}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
      </div>

      <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
        <button type="button" onClick={onClose} style={{
          flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
          background: 'white', cursor: 'pointer', color: '#64748b', fontWeight: '600', fontSize: '14px',
        }}>Cancel</button>
        <button type="submit" style={{
          flex: 1, padding: '12px', border: 'none', borderRadius: '12px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', cursor: 'pointer',
          color: 'white', fontWeight: '700', fontSize: '14px',
          boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
        }}>{initial ? 'Update' : 'Add Transaction'}</button>
      </div>
    </form>
  );
}

export default function Transactions() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [txRes, catRes] = await Promise.all([
        api.get(`/transactions?month=${month}&year=${year}`),
        api.get('/categories'),
      ]);
      setTransactions(txRes.data);
      setCategories(catRes.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, [month, year]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try { await api.delete(`/transactions/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  const filtered = transactions.filter(t => {
    return t.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'all' || t.type === filter);
  });

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>Transactions</h1>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '2px' }}>Manage your income & expenses</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', color: 'white', padding: '11px 20px',
            borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '14px',
            boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
          }}>
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {/* Summary mini cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div style={{ ...cardStyle, padding: '18px', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1px solid #bbf7d0' }}>
          <p style={{ fontSize: '12px', fontWeight: '600', color: '#16a34a', marginBottom: '4px' }}>↑ INCOME</p>
          <p style={{ fontSize: '22px', fontWeight: '800', color: '#15803d' }}>₹{totalIncome.toLocaleString('en-IN')}</p>
        </div>
        <div style={{ ...cardStyle, padding: '18px', background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', border: '1px solid #fecdd3' }}>
          <p style={{ fontSize: '12px', fontWeight: '600', color: '#e11d48', marginBottom: '4px' }}>↓ EXPENSES</p>
          <p style={{ fontSize: '22px', fontWeight: '800', color: '#be123c' }}>₹{totalExpense.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ ...cardStyle, padding: '16px', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input placeholder="Search transactions..." value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '36px' }} />
        </div>
        <select value={month} onChange={e => setMonth(Number(e.target.value))}
          style={{ ...inputStyle, width: 'auto', cursor: 'pointer' }}>
          {MONTHS.map((m, i) => <option key={i} value={i+1}>{m} {year}</option>)}
        </select>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'income', 'expense'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: '8px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: '600', transition: 'all 0.15s',
                background: filter === f ? '#6366f1' : '#f1f5f9',
                color: filter === f ? 'white' : '#64748b',
              }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div style={cardStyle}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '3px solid #e2e8f0', borderTopColor: '#6366f1', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
            <p style={{ fontSize: '36px', marginBottom: '8px' }}>💸</p>
            <p style={{ fontSize: '14px', fontWeight: '600' }}>No transactions found</p>
            <p style={{ fontSize: '12px', marginTop: '4px' }}>Add your first transaction above</p>
          </div>
        ) : (
          filtered.map((t, i) => (
            <div key={t.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 0',
              borderBottom: i < filtered.length - 1 ? '1px solid #f8fafc' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px', height: '46px', borderRadius: '14px', flexShrink: 0,
                  background: t.type === 'income' ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
                }}>
                  {t.category?.icon || '💰'}
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '2px' }}>{t.title}</p>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                    {t.category?.name} · {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {t.note && ` · ${t.note}`}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <p style={{ fontSize: '15px', fontWeight: '700', color: t.type === 'income' ? '#10b981' : '#f43f5e' }}>
                  {t.type === 'income' ? '+' : '-'}₹{Number(t.amount).toLocaleString('en-IN')}
                </p>
                <button onClick={() => { setEditing(t); setShowModal(true); }} style={{
                  background: '#f8fafc', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
                }}>
                  <Pencil size={14} color="#64748b" />
                </button>
                <button onClick={() => handleDelete(t.id)} style={{
                  background: '#fff1f2', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
                }}>
                  <Trash2 size={14} color="#f43f5e" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Transaction' : 'New Transaction'} onClose={() => setShowModal(false)}>
          <TransactionForm initial={editing} categories={categories}
            onSave={() => { setShowModal(false); fetchAll(); }}
            onClose={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  );
}
