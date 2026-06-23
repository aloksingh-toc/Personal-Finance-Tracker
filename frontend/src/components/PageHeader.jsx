export default function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>{title}</h1>
        {subtitle && <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '2px' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
