import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight } from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PIE_COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ef4444','#14b8a6'];

function StatCard({ label, value, icon: Icon, gradient, sub, subColor }) {
  return (
    <div style={{
      background: 'white', borderRadius: '20px', padding: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
      border: '1px solid rgba(0,0,0,0.04)', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '-20px', right: '-20px',
        width: '100px', height: '100px', borderRadius: '50%',
        background: gradient, opacity: 0.08,
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <p style={{ color: '#94a3b8', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </p>
        <div style={{
          padding: '8px', borderRadius: '12px',
          background: gradient, display: 'flex', alignItems: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          <Icon size={16} color="white" />
        </div>
      </div>
      <p style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1px', marginBottom: '6px' }}>
        ₹{Math.abs(value).toLocaleString('en-IN')}
      </p>
      {sub && (
        <p style={{ fontSize: '12px', color: subColor || '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ArrowUpRight size={12} />
          {sub}
        </p>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px', padding: '12px 16px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginBottom: '6px' }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color, fontSize: '13px', fontWeight: '600' }}>
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0, byCategory: {} });
  const [recent, setRecent] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [sumRes, recentRes] = await Promise.all([
          api.get(`/transactions/summary?month=${month}&year=${year}`),
          api.get(`/transactions?month=${month}&year=${year}&limit=5`),
        ]);
        setSummary(sumRes.data);
        setRecent(recentRes.data);

        const months = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(year, month - 1 - i, 1);
          months.push({ m: d.getMonth() + 1, y: d.getFullYear(), label: MONTHS[d.getMonth()] });
        }
        const results = await Promise.all(
          months.map(({ m, y }) => api.get(`/transactions/summary?month=${m}&year=${y}`))
        );
        setMonthlyData(months.map((mo, i) => ({
          name: mo.label,
          Income: results[i].data.income,
          Expense: results[i].data.expense,
        })));
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, [month, year]);

  const pieData = Object.entries(summary.byCategory).map(([name, value]) => ({ name, value }));
  const greeting = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '50%',
        border: '3px solid #e2e8f0', borderTopColor: '#6366f1',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '4px' }}>
            Good {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>Here's your financial snapshot</p>
        </div>
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          style={{
            padding: '10px 16px', borderRadius: '12px',
            border: '1px solid #e2e8f0', background: 'white',
            color: '#0f172a', fontSize: '14px', fontWeight: '600',
            cursor: 'pointer', outline: 'none',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m} {year}</option>)}
        </select>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        <StatCard label="Total Income" value={summary.income} icon={TrendingUp}
          gradient="linear-gradient(135deg, #10b981, #059669)" sub="This month" subColor="#10b981" />
        <StatCard label="Total Expenses" value={summary.expense} icon={TrendingDown}
          gradient="linear-gradient(135deg, #f43f5e, #e11d48)" sub="This month" subColor="#f43f5e" />
        <StatCard label="Net Balance" value={summary.balance} icon={Wallet}
          gradient={summary.balance >= 0 ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #f97316, #ea580c)'}
          sub={summary.balance >= 0 ? 'You\'re doing great!' : 'Over budget'} subColor={summary.balance >= 0 ? '#6366f1' : '#f97316'} />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
        {/* Bar/Area Chart */}
        <div style={{
          background: 'white', borderRadius: '20px', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', marginBottom: '20px' }}>
            Income vs Expenses
          </h2>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div style={{
          background: 'white', borderRadius: '20px', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', marginBottom: '20px' }}>
            Spending by Category
          </h2>
          {pieData.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '210px', color: '#94a3b8' }}>
              <span style={{ fontSize: '40px', marginBottom: '8px' }}>🎯</span>
              <p style={{ fontSize: '13px' }}>No expenses this month</p>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <ResponsiveContainer width="55%" height={210}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {pieData.slice(0, 5).map((item, i) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <p style={{ fontSize: '12px', fontWeight: '600', color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      <p style={{ fontSize: '11px', color: '#94a3b8' }}>₹{Number(item.value).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={{
        background: 'white', borderRadius: '20px', padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Recent Transactions</h2>
          <a href="/transactions" style={{
            fontSize: '13px', fontWeight: '600', color: '#6366f1',
            textDecoration: 'none', padding: '6px 14px',
            background: 'rgba(99,102,241,0.08)', borderRadius: '8px',
          }}>View all →</a>
        </div>

        {recent.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            <p style={{ fontSize: '32px', marginBottom: '8px' }}>💸</p>
            <p style={{ fontSize: '13px' }}>No transactions this month</p>
          </div>
        ) : (
          <div>
            {recent.map((t, i) => (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 0',
                borderBottom: i < recent.length - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '14px',
                    background: t.type === 'income' ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '20px', flexShrink: 0,
                  }}>
                    {t.category?.icon || '💰'}
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '2px' }}>{t.title}</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {t.category?.name} · {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{
                    fontSize: '15px', fontWeight: '700',
                    color: t.type === 'income' ? '#10b981' : '#f43f5e',
                  }}>
                    {t.type === 'income' ? '+' : '-'}₹{Number(t.amount).toLocaleString('en-IN')}
                  </p>
                  <p style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'capitalize' }}>{t.type}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
