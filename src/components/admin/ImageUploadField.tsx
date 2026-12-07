import { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Trash2, Upload } from 'lucide-react';
import {
  deleteArvenMediaByUrl,
  isProjectStorageUrl,
  uploadArvenMedia,
  type MediaFolder,
} from '../../services/storageService';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  value: string;
  folder: MediaFolder;
  onChange: (nextUrl: string) => void;
  aspectClass?: string;
}

export function ImageUploadField({
  label,
  helperText,
  value,
  folder,
  onChange,
  aspectClass = 'aspect-[16/9]',
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(5);
    setError(null);
    const previousUrl = value;

    try {
      const downloadUrl = await uploadArvenMedia(file, folder, (pct) => {
        setProgress(pct);
      });
      onChange(downloadUrl);
      if (previousUrl && previousUrl !== downloadUrl && isProjectStorageUrl(previousUrl)) {
        void deleteArvenMediaByUrl(previousUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الصورة.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = async () => {
    const previousUrl = value;
    setError(null);
    onChange('');
    if (previousUrl && isProjectStorageUrl(previousUrl)) {
      await deleteArvenMediaByUrl(previousUrl);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#F8FAFC]">{label}</label>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-300 transition-colors hover:text-red-200 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            إزالة الصورة
          </button>
        )}
      </div>

      {helperText && <p className="text-[11px] leading-relaxed text-[#94A3B8]">{helperText}</p>}

      {/* Preview Frame */}
      <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-[#0B0E16]">
        {value ? (
          <div className={`relative w-full overflow-hidden ${aspectClass} max-h-56 bg-[#090B10]`}>
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 px-4 py-6 text-center">
            <ImageIcon className="h-6 w-6 text-[#94A3B8]/60" aria-hidden="true" />
            <p className="text-xs text-[#94A3B8]">لم يتم تعيين صورة بعد</p>
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-col gap-2.5 border-t border-white/[0.08] p-3 sm:flex-row sm:items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-4 py-2 text-xs font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A] hover:text-[#090B10] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploading
              ? `جارٍ الرفع (${progress}%)...`
              : value
                ? 'استبدال الصورة (Storage)'
                : 'رفع صورة (Storage)'}
          </button>

          <div className="relative flex-1">
            <Link2
              className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="url"
              dir="ltr"
              value={value}
              onChange={(e) => {
                setError(null);
                onChange(e.target.value);
              }}
              placeholder="https://... أو مسار صورة معتمد"
              className="h-10 w-full rounded-md border border-white/10 bg-[#111520] pr-9 pl-3 text-left text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#F6D58A]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Upload progress indicator */}
        {uploading && (
          <div className="h-1 w-full bg-white/[0.06]">
            <div
              className="h-full bg-[#F6D58A] transition-all duration-150"
              style={{ width: `${Math.max(8, progress)}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-relaxed text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
