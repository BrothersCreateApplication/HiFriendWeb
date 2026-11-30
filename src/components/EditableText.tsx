'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getContent, setContent } from '@/lib/content-store';
import { useAdmin } from '@/contexts/AdminContext';

interface EditableTextProps {
  id: string;
  fallback: string;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  label?: string;
}

export default function EditableText({
  id,
  fallback,
  className = '',
  style,
  as: Tag = 'span',
}: EditableTextProps) {
  const { editMode } = useAdmin();
  const [text, setText] = useState(fallback);
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load from localStorage
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      setText(getContent(id, fallback));
    });
    return () => cancelAnimationFrame(frame);
  }, [id, fallback]);

  // Listen for external changes
  useEffect(() => {
    if (!mounted) return;
    const handler = () => setText(getContent(id, fallback));
    window.addEventListener('hf-content-changed', handler);
    window.addEventListener('hf-content-reset', handler);
    return () => {
      window.removeEventListener('hf-content-changed', handler);
      window.removeEventListener('hf-content-reset', handler);
    };
  }, [mounted, id, fallback]);

  // Start editing
  const startEditing = useCallback(() => {
    setDraft(text);
    setEditing(true);
  }, [text]);

  // Save on blur
  const finishEditing = useCallback(() => {
    setEditing(false);
    if (draft !== text) {
      setContent(id, draft);
      setText(draft);
    }
  }, [draft, text, id]);

  // Handle keydown (Escape to cancel)
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDraft(text);
        setEditing(false);
      }
    },
    [text],
  );

  // Auto-focus textarea when editing starts
  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [editing]);

  // Auto-resize textarea
  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [editing, draft]);

  // If editing, show textarea
  if (editing) {
    return (
      <textarea
        ref={textareaRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={finishEditing}
        onKeyDown={handleKeyDown}
        className="w-full bg-white border-2 border-blue-400 rounded-lg px-2 py-1 text-inherit font-inherit resize-none outline-none shadow-lg shadow-blue-100"
        rows={1}
        style={style}
      />
    );
  }

  // Normal display mode — with inline edit trigger if admin
  return (
    <Tag
      className={`${className} ${editMode ? 'cursor-pointer hover:ring-2 hover:ring-blue-400 hover:ring-inset rounded transition-all group relative' : ''}`}
      style={style}
      onClick={editMode ? startEditing : undefined}
    >
      {text}
      {editMode && (
        <span className="inline-flex items-center justify-center w-5 h-5 ml-1 text-[11px] bg-blue-100 text-blue-600 rounded opacity-0 group-hover:opacity-100 transition-opacity align-middle">
          ✎
        </span>
      )}
    </Tag>
  );
}
