export default function AuthSubmitButton({ loading, loadingLabel, label }) {
  return (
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
      {loading ? loadingLabel : label}
    </button>
  );
}
