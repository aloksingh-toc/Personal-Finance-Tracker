const VARIANTS = {
  default: { background: '#f8fafc' },
  danger: { background: '#fff1f2' },
};

export default function IconButton({ icon: Icon, variant = 'default', onClick, color }) {
  return (
    <button onClick={onClick} style={{
      ...VARIANTS[variant], border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', display: 'flex',
    }}>
      <Icon size={14} color={color} />
    </button>
  );
}
