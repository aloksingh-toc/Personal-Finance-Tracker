import { gradientButtonStyle } from '../styles/shared';

export default function FormActions({ onCancel, submitLabel, marginTop = '20px', loading = false }) {
  return (
    <div style={{ display: 'flex', gap: '10px', marginTop }}>
      <button type="button" onClick={onCancel} disabled={loading} style={{
        flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
        background: 'white', cursor: loading ? 'not-allowed' : 'pointer', color: '#64748b', fontWeight: '600', fontSize: '14px',
        opacity: loading ? 0.6 : 1,
      }}>Cancel</button>
      <button type="submit" disabled={loading} style={{
        ...gradientButtonStyle, flex: 1, padding: '12px', fontSize: '14px',
        cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
      }}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </div>
  );
}
