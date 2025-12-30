import React, { useEffect, useRef } from 'react';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

const OtpInput: React.FC<OtpInputProps> = ({ length = 6, value, onChange, disabled }) => {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const vals = Array.from({ length }, (_, i) => value[i] || '');

  useEffect(() => {
    // focus first empty on mount
    const idx = vals.findIndex((v) => !v);
    if (idx >= 0) inputsRef.current[idx]?.focus();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (i: number, v: string) => {
    if (disabled) return;
    const d = v.replace(/\D/g, '').slice(-1); // accept digits only, last typed
    const arr = value.split('');
    arr[i] = d || '';
    const next = arr.join('');
    onChange(next);
    if (d && i < length - 1) inputsRef.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'Backspace' && !vals[i] && i > 0) {
      const arr = value.split('');
      arr[i - 1] = '';
      onChange(arr.join(''));
      inputsRef.current[i - 1]?.focus();
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (text) {
      onChange(text.padEnd(length).slice(0, length));
      e.preventDefault();
      const last = Math.min(text.length, length) - 1;
      if (last >= 0) inputsRef.current[last]?.focus();
    }
  };

  return (
    <div className="flex gap-3">
      {vals.map((ch, i) => (
        <input
          key={i}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={ch}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          ref={(el) => (inputsRef.current[i] = el)}
          className="w-12 h-12 text-center text-lg border rounded-md focus:ring-2 focus:ring-[#4d7c0f]"
          disabled={disabled}
        />
      ))}
    </div>
  );
};

export default OtpInput;
