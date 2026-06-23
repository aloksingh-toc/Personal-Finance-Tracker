import { Pencil, Trash2 } from 'lucide-react';
import IconButton from './IconButton';
import { formatCurrency } from '../utils/format';

export default function TransactionRow({ t, isLast, onEdit, onDelete, compact = false }) {
  const dateOpts = compact
    ? { day: 'numeric', month: 'short' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  const iconSize = compact ? '44px' : '46px';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 0',
      borderBottom: isLast ? 'none' : (compact ? '1px solid #f1f5f9' : '1px solid #f8fafc'),
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: iconSize, height: iconSize, borderRadius: '14px', flexShrink: 0,
          background: t.type === 'income' ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
        }}>
          {t.category?.icon || '💰'}
        </div>
        <div>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '2px' }}>{t.title}</p>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            {t.category?.name} · {new Date(t.date).toLocaleDateString('en-IN', dateOpts)}
            {!compact && t.note && ` · ${t.note}`}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={compact ? { textAlign: 'right' } : undefined}>
          <p style={{ fontSize: '15px', fontWeight: '700', color: t.type === 'income' ? '#10b981' : '#f43f5e' }}>
            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
          </p>
          {compact && <p style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'capitalize' }}>{t.type}</p>}
        </div>
        {!compact && (
          <>
            <IconButton icon={Pencil} color="#64748b" onClick={onEdit} />
            <IconButton icon={Trash2} variant="danger" color="#f43f5e" onClick={onDelete} />
          </>
        )}
      </div>
    </div>
  );
}
