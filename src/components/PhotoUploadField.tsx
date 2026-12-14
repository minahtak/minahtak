import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { uploadImageFile } from '../services/firestoreService';
import { SafeImage } from './SafeImage';

interface PhotoUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  helperText?: string;
}

export function PhotoUploadField({
  label,
  value,
  onChange,
  helperText,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const mediaUrl = await uploadImageFile(file);
      onChange(mediaUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '사진 업로드에 실패했습니다.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#111111]">{label}</span>
        {helperText && (
          <span className="text-xs text-[#6B6F76]">{helperText}</span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="flex items-center gap-4 p-3 border-2 border-[#111111]/25 rounded-xl bg-[#FFFDF7]">
          <div className="w-24 h-20 rounded-lg overflow-hidden border border-[#111111]/20 shrink-0 bg-[#F3F4F6]">
            <SafeImage
              src={value}
              alt="업로드된 사진 미리보기"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border-2 border-[#111111] rounded-lg hover:bg-[#FEF08A] cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? '올리는 중...' : '사진 바꾸기'}</span>
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-600 bg-white border border-[#111111]/25 hover:border-rose-600 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>삭제</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="w-full py-5 px-4 border-2 border-dashed border-[#111111]/40 hover:border-[#111111] rounded-xl bg-[#FFFDF7] hover:bg-[#FEF9C3]/40 flex flex-col items-center justify-center gap-1.5 text-sm text-[#3A3D42] transition-colors cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 animate-spin accent-text" />
          ) : (
            <ImagePlus className="w-5 h-5 accent-text" />
          )}
          <span className="font-semibold text-[#111111]">
            {uploading
              ? '사진을 올리고 있어요...'
              : '폰 · 컴퓨터에서 사진 선택하기'}
          </span>
        </button>
      )}

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

interface GalleryUploadFieldProps {
  label: string;
  values: string[];
  onChange: (nextValues: string[]) => void;
  maxCount?: number;
}

export function GalleryUploadField({
  label,
  values,
  onChange,
  maxCount = 6,
}: GalleryUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = maxCount - values.length;
    if (remaining <= 0) return;

    setUploading(true);
    setError(null);
    try {
      const selected = files.slice(0, remaining);
      const uploaded: string[] = [];
      for (const file of selected) {
        const mediaUrl = await uploadImageFile(file);
        uploaded.push(mediaUrl);
      }
      onChange([...values, ...uploaded].slice(0, maxCount));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '사진 업로드에 실패했습니다.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAt = (idx: number) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#111111]">{label}</span>
        <span className="text-xs font-mono-tabular text-[#6B6F76]">
          {values.length} / {maxCount}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesChange}
        className="hidden"
      />

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {values.map((imgUrl, idx) => (
          <div
            key={imgUrl + idx}
            className="relative aspect-square rounded-lg overflow-hidden border-2 border-[#111111]/25 bg-[#F3F4F6]"
          >
            <SafeImage
              src={imgUrl}
              alt={`추가 사진 ${idx + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemoveAt(idx)}
              className="absolute top-1 right-1 p-1 bg-white/95 text-rose-600 border border-[#111111] rounded-md cursor-pointer"
              aria-label="사진 삭제"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}

        {values.length < maxCount && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="aspect-square rounded-lg border-2 border-dashed border-[#111111]/35 hover:border-[#111111] bg-[#FFFDF7] hover:bg-[#FEF9C3]/40 flex flex-col items-center justify-center gap-1 text-xs text-[#3A3D42] cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin accent-text" />
            ) : (
              <ImagePlus className="w-4 h-4 accent-text" />
            )}
            <span>{uploading ? '올리는 중' : '사진 추가'}</span>
          </button>
        )}
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
