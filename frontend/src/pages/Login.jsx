import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import AuthLayout from '../components/AuthLayout';
import PasswordField from '../components/PasswordField';
import { focusBorder, blurBorder } from '../styles/shared';

const inputStyle = {
  width: '100%', padding: '13px 16px',
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px', color: 'white',
  fontSize: '14px', outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block', color: 'rgba(255,255,255,0.7)',
  fontSize: '13px', fontWeight: '600', marginBottom: '8px',
};

const statChips = [
  {
    position: { top: '15%', left: '8%' },
    label: 'Monthly Savings', value: '₹24,500', sub: '↑ 18% this month', subColor: '#34d399',
  },
  {
    position: { bottom: '20%', right: '7%' },
    label: 'Total Balance', value: '₹1,28,000', sub: '↑ On track', subColor: '#34d399',
  },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout statChips={statChips}>
      <h2 style={{ color: 'white', fontSize: '26px', fontWeight: '700', marginBottom: '6px', letterSpacing: '-0.5px' }}>
        Welcome back 👋
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', marginBottom: '32px' }}>
        Sign in to manage your finances
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Email address</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            style={inputStyle}
            onFocus={focusBorder}
            onBlur={blurBorder}
          />
        </div>

        <div style={{ marginBottom: '28px' }}>
          <label style={labelStyle}>Password</label>
          <PasswordField
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '14px',
            background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', borderRadius: '12px',
            color: 'white', fontWeight: '700', fontSize: '15px',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
            transition: 'all 0.2s',
            letterSpacing: '0.2px',
          }}
        >
          {loading ? 'Signing in...' : 'Sign in →'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Don't have an account? </span>
        <Link to="/register" style={{ color: '#818cf8', fontWeight: '600', fontSize: '14px', textDecoration: 'none' }}>
          Register free
        </Link>
      </div>
    </AuthLayout>
  );
}
