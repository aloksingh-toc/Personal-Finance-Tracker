export default function Spinner({ size = 32, padding = '60px' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding }}>
      <div style={{
        width: `${size}px`, height: `${size}px`, borderRadius: '50%',
        border: '3px solid #e2e8f0', borderTopColor: '#6366f1',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
