export default function TypeToggle({ value, onChange, disabled = false }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: '#f8fafc', borderRadius: '14px', padding: '4px' }}>
      {['expense', 'income'].map(t => (
        <button key={t} type="button" disabled={disabled}
          onClick={() => onChange(t)}
          style={{
            flex: 1, padding: '10px', borderRadius: '10px', border: 'none',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontWeight: '700', fontSize: '13px', transition: 'all 0.15s',
            background: value === t ? (t === 'expense' ? '#f43f5e' : '#10b981') : 'transparent',
            color: value === t ? 'white' : '#94a3b8',
          }}>
          {t === 'expense' ? '↓ Expense' : '↑ Income'}
        </button>
      ))}
    </div>
  );
}
