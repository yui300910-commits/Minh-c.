import React, { useState } from 'react';
import { Upload, Link as LinkIcon, X } from 'lucide-react';
import { compressImageFile } from '../firebase';

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
  maxDimension?: number;
  helperText?: string;
}

export const ImageField: React.FC<ImageFieldProps> = ({
  label,
  value,
  onChange,
  disabled = false,
  maxDimension = 420,
  helperText = 'Tải ảnh từ máy (tự nén nhẹ) hoặc dán đường dẫn URL hình ảnh.',
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file, maxDimension, 0.78);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được ảnh.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="md-label">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <label
          className={`md-btn text-xs py-1.5 px-3 ${
            disabled || busy ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          {busy ? 'Đang xử lý...' : 'Tải ảnh từ máy'}
          <input
            type="file"
            accept="image/*"
            disabled={disabled || busy}
            onChange={handleFile}
            className="hidden"
          />
        </label>
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="md-btn text-xs py-1.5 px-2.5 md-btn-danger"
          >
            <X className="w-3.5 h-3.5" />
            Gỡ ảnh
          </button>
        )}
      </div>
      <div className="relative">
        <LinkIcon className="w-3.5 h-3.5 text-[#8a948d] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={value.startsWith('data:') ? '' : value}
          onChange={(e) => onChange(e.target.value.trim())}
          disabled={disabled}
          placeholder={
            value.startsWith('data:')
              ? 'Đã chọn ảnh tải từ máy (dán URL mới nếu muốn thay thế)'
              : 'https://... (hoặc tải ảnh từ máy)'
          }
          className="md-input pl-8 text-xs"
        />
      </div>
      {error ? (
        <p className="text-xs text-[#a94b44]">{error}</p>
      ) : (
        <p className="text-[11px] text-[#7c867f]">{helperText}</p>
      )}
    </div>
  );
};
