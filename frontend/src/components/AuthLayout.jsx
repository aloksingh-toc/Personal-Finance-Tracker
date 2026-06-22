import { TrendingUp } from 'lucide-react';

function StatChip({ position, label, value, sub, subColor }) {
  return (
    <div style={{
      position: 'absolute', ...position,
      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
      backdropFilter: 'blur(12px)', borderRadius: '16px',
      padding: '14px 20px', color: 'white',
    }}>
      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '20px', fontWeight: '700' }}>{value}</div>
      <div style={{ fontSize: '11px', color: subColor, marginTop: '2px' }}>{sub}</div>
    </div>
  );
}

export default function AuthLayout({ statChips = [], children }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #0f172a 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '-80px', right: '-80px',
        width: '400px', height: '400px',
        background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />
      <div style={{
        position: 'absolute', bottom: '-100px', left: '-60px',
        width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />

      {statChips.map((chip, i) => <StatChip key={i} {...chip} />)}

      <div style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(24px)',
        borderRadius: '24px',
        padding: '48px 40px',
        width: '100%',
        maxWidth: '420px',
        position: 'relative',
        zIndex: 10,
        boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '36px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            padding: '10px', borderRadius: '14px',
            boxShadow: '0 8px 20px rgba(99,102,241,0.4)',
            display: 'flex', alignItems: 'center',
          }}>
            <TrendingUp size={22} color="white" />
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: '800', fontSize: '22px', letterSpacing: '-0.5px' }}>FinTrack</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Personal Finance Tracker</div>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
