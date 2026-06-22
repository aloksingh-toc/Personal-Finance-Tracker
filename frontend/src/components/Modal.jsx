import { X } from 'lucide-react';
import { modalOverlayStyle } from '../styles/shared';

export default function Modal({ title, onClose, maxWidth = '440px', children }) {
  return (
    <div style={modalOverlayStyle}>
      <div style={{
        background: 'white', borderRadius: '24px', width: '100%', maxWidth,
        boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px', borderBottom: '1px solid #f1f5f9',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{title}</h3>
          <button onClick={onClose} style={{
            background: '#f1f5f9', border: 'none', cursor: 'pointer',
            borderRadius: '8px', padding: '6px', display: 'flex', alignItems: 'center',
          }}>
            <X size={16} color="#64748b" />
          </button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
}
