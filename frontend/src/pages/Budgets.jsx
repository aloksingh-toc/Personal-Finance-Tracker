import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Trash2, X, Target } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function BudgetForm({ categories, month, year, onSave, onClose }) {
  const [form, setForm] = useState({ categoryId: '', amount: '' });
  const expenseCats = categories.filter(c => c.type === 'expense');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/budgets', { ...form, month, year });
      toast.success('Budget saved');
      onSave();
    } catch { toast.error('Failed to save'); }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px',
    border: '1.5px solid #e2e8f0', borderRadius: '12px',
    fontSize: '14px', outline: 'none', background: '#f8fafc',
    boxSizing: 'border-box', marginBottom: '14px', cursor: 'pointer',
  };

  return (
    <form onSubmit={handleSubmit}>
      <select required value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
        style={inputStyle}
        onFocus={e => e.target.style.borderColor = '#6366f1'}
        onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
        <option value="">Select expense category</option>
        {expenseCats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
      </select>

      <input required type="number" min="1" step="0.01" placeholder="Monthly budget amount (₹)"
        value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
        style={{ ...inputStyle, cursor: 'text' }}
        onFocus={e => e.target.style.borderColor = '#6366f1'}
        onBlur={e => e.target.style.borderColor = '#e2e8f0'} />

      <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
        <button type="button" onClick={onClose} style={{
          flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
          background: 'white', cursor: 'pointer', color: '#64748b', fontWeight: '600', fontSize: '14px',
        }}>Cancel</button>
        <button type="submit" style={{
          flex: 1, padding: '12px', border: 'none', borderRadius: '12px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', cursor: 'pointer',
          color: 'white', fontWeight: '700', fontSize: '14px',
          boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
        }}>Save Budget</button>
      </div>
    </form>
  );
}

export default function Budgets() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const fetchAll = async () => {
    try {
      const [budRes, catRes] = await Promise.all([
        api.get(`/budgets?month=${month}&year=${year}`),
        api.get('/categories'),
      ]);
      setBudgets(budRes.data);
      setCategories(catRes.data);
    } catch {}
  };

  useEffect(() => { fetchAll(); }, [month, year]);

  const handleDelete = async (id) => {
    if (!confirm('Remove this budget?')) return;
    try { await api.delete(`/budgets/${id}`); toast.success('Removed'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const overallPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>Budgets</h1>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '2px' }}>Set and track monthly spending limits</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            style={{
              padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
              fontSize: '14px', fontWeight: '600', color: '#0f172a', background: 'white',
              outline: 'none', cursor: 'pointer',
            }}>
            {MONTHS.map((m, i) => <option key={i} value={i+1}>{m} {year}</option>)}
          </select>
          <button onClick={() => setShowModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              border: 'none', color: 'white', padding: '11px 20px',
              borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '14px',
              boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
            }}>
            <Plus size={16} /> Set Budget
          </button>
        </div>
      </div>

      {/* Overall summary card */}
      {budgets.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #0f172a, #1e1b4b)',
          borderRadius: '20px', padding: '24px', marginBottom: '24px',
          boxShadow: '0 8px 30px rgba(15,23,42,0.25)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                Overall Budget · {MONTHS[month-1]} {year}
              </p>
              <p style={{ color: 'white', fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
                ₹{totalSpent.toLocaleString('en-IN')}
                <span style={{ fontSize: '16px', fontWeight: '400', color: 'rgba(255,255,255,0.4)' }}>
                  {' '}/ ₹{totalBudget.toLocaleString('en-IN')}
                </span>
              </p>
            </div>
            <div style={{
              background: overallPct > 90 ? 'rgba(244,63,94,0.2)' : 'rgba(99,102,241,0.2)',
              padding: '12px', borderRadius: '14px',
            }}>
              <Target size={22} color={overallPct > 90 ? '#f43f5e' : '#a5b4fc'} />
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '99px', height: '8px', marginBottom: '8px' }}>
            <div style={{
              height: '100%', borderRadius: '99px', transition: 'width 0.5s',
              width: `${overallPct}%`,
              background: overallPct > 90 ? 'linear-gradient(90deg, #f43f5e, #fb7185)' :
                overallPct > 70 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' :
                'linear-gradient(90deg, #6366f1, #a78bfa)',
            }} />
          </div>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>
            {overallPct.toFixed(0)}% used · ₹{(totalBudget - totalSpent).toLocaleString('en-IN')} remaining
          </p>
        </div>
      )}

      {/* Budget cards */}
      {budgets.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '20px', padding: '60px',
          textAlign: 'center', color: '#94a3b8',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>🎯</p>
          <p style={{ fontSize: '16px', fontWeight: '700', color: '#374151', marginBottom: '6px' }}>No budgets set</p>
          <p style={{ fontSize: '13px', marginBottom: '20px' }}>Set spending limits for {MONTHS[month-1]} {year}</p>
          <button onClick={() => setShowModal(true)}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
              color: 'white', padding: '12px 28px', borderRadius: '12px',
              cursor: 'pointer', fontWeight: '700', fontSize: '14px',
              boxShadow: '0 4px 15px rgba(99,102,241,0.3)',
            }}>
            Set your first budget
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {budgets.map(b => {
            const pct = Math.min((b.spent / b.amount) * 100, 100);
            const over = b.spent > b.amount;
            const warn = pct >= 80;
            const barColor = over ? 'linear-gradient(90deg, #f43f5e, #fb7185)' :
              warn ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' :
              'linear-gradient(90deg, #6366f1, #a78bfa)';

            return (
              <div key={b.id} style={{
                background: 'white', borderRadius: '18px', padding: '20px',
                border: over ? '1.5px solid #fecdd3' : '1px solid #f1f5f9',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '46px', height: '46px', borderRadius: '14px',
                      background: (b.category?.color || '#6366f1') + '15',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px',
                    }}>
                      {b.category?.icon}
                    </div>
                    <div>
                      <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', marginBottom: '2px' }}>{b.category?.name}</p>
                      <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        ₹{b.spent.toLocaleString('en-IN')} spent of ₹{b.amount.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {over && <span style={{ background: '#fff1f2', color: '#f43f5e', fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '99px' }}>Over budget</span>}
                    {!over && warn && <span style={{ background: '#fffbeb', color: '#d97706', fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '99px' }}>⚠️ Warning</span>}
                    <button onClick={() => handleDelete(b.id)} style={{
                      background: '#fff1f2', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
                    }}>
                      <Trash2 size={14} color="#f43f5e" />
                    </button>
                  </div>
                </div>

                <div style={{ background: '#f1f5f9', borderRadius: '99px', height: '8px', marginBottom: '8px' }}>
                  <div style={{
                    height: '100%', borderRadius: '99px', transition: 'width 0.5s',
                    width: `${pct}%`, background: barColor,
                  }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>{pct.toFixed(0)}% used</p>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: over ? '#f43f5e' : '#64748b' }}>
                    {over ? `₹${(b.spent - b.amount).toLocaleString('en-IN')} over` : `₹${(b.amount - b.spent).toLocaleString('en-IN')} left`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)' }}>
          <div style={{ background: 'white', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>Set Budget</h3>
              <button onClick={() => setShowModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '6px', display: 'flex' }}>
                <X size={16} color="#64748b" />
              </button>
            </div>
            <div style={{ padding: '24px' }}>
              <BudgetForm categories={categories} month={month} year={year}
                onSave={() => { setShowModal(false); fetchAll(); }} onClose={() => setShowModal(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
