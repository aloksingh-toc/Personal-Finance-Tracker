import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { focusBorder, blurBorder } from '../styles/shared';

export default function PasswordField({ value, onChange, placeholder, style }) {
  const [showPass, setShowPass] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <input
        type={showPass ? 'text' : 'password'}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...style, paddingRight: '48px' }}
        onFocus={focusBorder}
        onBlur={blurBorder}
      />
      <button
        type="button"
        onClick={() => setShowPass(!showPass)}
        style={{
          position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)',
          display: 'flex', alignItems: 'center',
        }}
      >
        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}
