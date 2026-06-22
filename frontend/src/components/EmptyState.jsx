export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
      <p style={{ fontSize: '36px', marginBottom: '8px' }}>{icon}</p>
      <p style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>{title}</p>
      {subtitle && <p style={{ fontSize: '12px', marginTop: '4px', marginBottom: action ? '20px' : 0 }}>{subtitle}</p>}
      {action}
    </div>
  );
}
