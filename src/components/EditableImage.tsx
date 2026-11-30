'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getContent, setContent } from '@/lib/content-store';
import { useAdmin } from '@/contexts/AdminContext';

interface EditableImageProps {
  id: string;
  fallback: string;
  alt?: string;
  className?: string;
  fit?: 'cover' | 'contain' | 'fill';
  wrapperClassName?: string;
  label?: string;
}

export default function EditableImage({
  id,
  fallback,
  alt = '',
  className = '',
  fit = 'cover',
  wrapperClassName = '',
}: EditableImageProps) {
  const { editMode } = useAdmin();
  const [currentSrc, setCurrentSrc] = useState(fallback);
  const [mounted, setMounted] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      setCurrentSrc(getContent(id, fallback));
    });
    return () => cancelAnimationFrame(frame);
  }, [id, fallback]);

  useEffect(() => {
    if (!mounted) return;
    const handler = () => setCurrentSrc(getContent(id, fallback));
    window.addEventListener('hf-content-changed', handler);
    window.addEventListener('hf-content-reset', handler);
    return () => {
      window.removeEventListener('hf-content-changed', handler);
      window.removeEventListener('hf-content-reset', handler);
    };
  }, [mounted, id, fallback]);

  // Close editor on outside click
  useEffect(() => {
    if (!showEditor) return;
    const handleClick = (e: MouseEvent) => {
      if (editorRef.current && !editorRef.current.contains(e.target as Node)) {
        setShowEditor(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showEditor]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }, []);

  const handleFileUpload = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Chỉ chấp nhận file ảnh');
        return;
      }
      // Block SVG — can contain scripts that bypass <img> restrictions
      if (file.type === 'image/svg+xml') {
        showToast('Không hỗ trợ upload file SVG vì lý do bảo mật');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('Ảnh không được quá 5MB');
        return;
      }
      setUploading(true);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        // Validate it's a real image data URL (not SVG, not arbitrary data)
        if (!dataUrl.startsWith('data:image/') || dataUrl.includes('image/svg')) {
          showToast('File ảnh không hợp lệ');
          setUploading(false);
          return;
        }
        setCurrentSrc(dataUrl);
        setContent(id, dataUrl);
        setUploading(false);
        setShowEditor(false);
        showToast('✅ Ảnh đã được cập nhật');
      };
      reader.readAsDataURL(file);
    },
    [id, showToast],
  );

  const handleUrlSave = useCallback(
    (url: string) => {
      // Only allow http/https URLs (prevent javascript: URLs)
      if (!/^https?:\/\//i.test(url)) {
        showToast('URL không hợp lệ — chỉ chấp nhận http/https');
        return;
      }
      setCurrentSrc(url);
      setContent(id, url);
      setShowEditor(false);
      showToast('✅ Ảnh đã được cập nhật');
    },
    [id, showToast],
  );

  const handleRemove = useCallback(() => {
    setCurrentSrc(fallback);
    setContent(id, '');
    setShowEditor(false);
    showToast('Đã đặt lại ảnh mặc định');
  }, [fallback, id, showToast]);

  const isDataUrl = currentSrc.startsWith('data:') || currentSrc.startsWith('blob:');

  return (
    <div className={`${wrapperClassName} ${editMode ? 'group' : ''}`}>
      {isDataUrl ? (
        <img src={currentSrc} alt={alt} className={className} style={{ objectFit: fit }} />
      ) : (
        <div
          className={`bg-cover bg-center ${className}`}
          style={{ backgroundImage: `url(${currentSrc})`, backgroundSize: fit }}
        />
      )}

      {/* Edit overlay */}
      {editMode && (
        <div
          onClick={() => setShowEditor(true)}
          className="absolute inset-0 bg-black/0 hover:bg-black/30 cursor-pointer transition-all rounded flex items-center justify-center"
        >
          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 text-gray-800 px-3 py-1.5 rounded-lg text-xs font-medium shadow-lg flex items-center gap-1.5">
            📷 Thay ảnh
          </span>
        </div>
      )}

      {/* Image editor popup */}
      {showEditor && (
        <div
          ref={editorRef}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40"
          onClick={() => setShowEditor(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-base">📷 Thay đổi ảnh</h3>
              <button
                onClick={() => setShowEditor(false)}
                className="text-gray-400 hover:text-gray-600 text-lg leading-none"
              >
                ✕
              </button>
            </div>

            {/* Current preview */}
            <div className="mb-4 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
              {isDataUrl ? (
                <img src={currentSrc} alt="" className="max-h-48 w-full object-contain bg-white" />
              ) : (
                <div
                  className="w-full h-40 bg-cover bg-center"
                  style={{ backgroundImage: `url(${currentSrc})` }}
                />
              )}
            </div>

            {/* Upload area */}
            <div
              className="border-2 border-dashed border-gray-300 rounded-xl p-4 mb-4 text-center hover:border-blue-400 transition-colors cursor-pointer bg-gray-50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files[0];
                if (f) handleFileUpload(f);
              }}
            >
              <label className="cursor-pointer block">
                <svg
                  className="w-8 h-8 mx-auto text-gray-400 mb-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <p className="text-sm text-gray-500 mb-1">
                  {uploading ? 'Đang tải lên…' : 'Kéo thả ảnh hoặc click để chọn'}
                </p>
                <p className="text-[10px] text-gray-400">PNG, JPG, WEBP — tối đa 5MB</p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                />
              </label>
            </div>

            {/* URL input */}
            <ImageUrlInput onSave={handleUrlSave} />

            {/* Footer */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
              <button
                onClick={handleRemove}
                className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                🗑️ Đặt lại mặc định
              </button>
              <button
                onClick={() => setShowEditor(false)}
                className="flex-1 px-3 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] px-4 py-2 bg-gray-900 text-white text-sm rounded-xl shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ─── URL input sub-component ─── */
function ImageUrlInput({ onSave }: { onSave: (url: string) => void }) {
  const [url, setUrl] = useState('');
  const [previewError, setPreviewError] = useState(false);

  return (
    <div className="flex gap-2">
      <div className="flex-1 relative">
        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setPreviewError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && url.trim()) onSave(url.trim());
          }}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
          placeholder="Hoặc dán URL ảnh…"
        />
        {url && !previewError && (
          <img
            src={url}
            alt=""
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded object-cover border"
            onError={() => setPreviewError(true)}
          />
        )}
      </div>
      <button
        onClick={() => url.trim() && onSave(url.trim())}
        disabled={!url.trim()}
        className="px-3 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Áp dụng
      </button>
    </div>
  );
}
