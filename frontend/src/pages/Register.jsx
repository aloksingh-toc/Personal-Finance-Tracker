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
    position: { top: '12%', right: '8%' },
    label: 'Budget Used', value: '68%', sub: '⚡ ₹3,200 remaining', subColor: '#fbbf24',
  },
  {
    position: { bottom: '18%', left: '7%' },
    label: 'Total Expenses', value: '₹42,800', sub: '↓ 5% vs last month', subColor: '#f87171',
  },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout statChips={statChips}>
      <h2 style={{ color: 'white', fontSize: '26px', fontWeight: '700', marginBottom: '6px', letterSpacing: '-0.5px' }}>
        Create account 🚀
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', marginBottom: '32px' }}>
        Start tracking your money — free forever
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Full Name</label>
          <input
            type="text" required
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="Alok Singh"
            style={inputStyle}
            onFocus={focusBorder}
            onBlur={blurBorder}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Email address</label>
          <input
            type="email" required
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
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
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="Min. 6 characters"
            style={inputStyle}
          />
        </div>

        <button type="submit" disabled={loading}
          style={{
            width: '100%', padding: '14px',
            background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', borderRadius: '12px',
            color: 'white', fontWeight: '700', fontSize: '15px',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
            letterSpacing: '0.2px',
          }}>
          {loading ? 'Creating account...' : 'Create free account →'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Already have an account? </span>
        <Link to="/login" style={{ color: '#818cf8', fontWeight: '600', fontSize: '14px', textDecoration: 'none' }}>
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
