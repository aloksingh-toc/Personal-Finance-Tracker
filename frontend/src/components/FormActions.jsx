import { gradientButtonStyle } from '../styles/shared';

export default function FormActions({ onCancel, submitLabel, marginTop = '20px' }) {
  return (
    <div style={{ display: 'flex', gap: '10px', marginTop }}>
      <button type="button" onClick={onCancel} style={{
        flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '12px',
        background: 'white', cursor: 'pointer', color: '#64748b', fontWeight: '600', fontSize: '14px',
      }}>Cancel</button>
      <button type="submit" style={{ ...gradientButtonStyle, flex: 1, padding: '12px', fontSize: '14px' }}>
        {submitLabel}
      </button>
    </div>
  );
}
