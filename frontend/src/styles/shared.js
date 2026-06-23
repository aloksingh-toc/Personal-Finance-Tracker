export const cardStyle = {
  background: 'white', borderRadius: '20px', padding: '24px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)',
};

export const inputStyle = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid #e2e8f0', borderRadius: '12px',
  fontSize: '14px', color: '#0f172a', outline: 'none',
  background: '#f8fafc', boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

export const modalOverlayStyle = {
  position: 'fixed', inset: 0, zIndex: 50,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
  background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)',
};

export const gradientButtonStyle = {
  border: 'none', borderRadius: '12px',
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  cursor: 'pointer', color: 'white', fontWeight: '700',
  boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
};

export function focusBorder(e) { e.target.style.borderColor = '#6366f1'; }
export function blurBorder(e) { e.target.style.borderColor = '#e2e8f0'; }

export const authInputStyle = {
  width: '100%', padding: '13px 16px',
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px', color: 'white',
  fontSize: '14px', outline: 'none',
  boxSizing: 'border-box',
};

export const authLabelStyle = {
  display: 'block', color: 'rgba(255,255,255,0.7)',
  fontSize: '13px', fontWeight: '600', marginBottom: '8px',
};
