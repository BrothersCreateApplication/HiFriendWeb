'use client';

import { useAdmin } from '@/contexts/AdminContext';
import { useCallback } from 'react';

export default function AdminToolbar() {
  const { isAdmin, editMode, setEditMode, logout } = useAdmin();

  const handleLogout = useCallback(async () => {
    setEditMode(false);
    await logout();
  }, [logout, setEditMode]);

  if (!isAdmin) return null;

  return (
    <>
      {/* Edit mode indicator bar */}
      {editMode && (
        <div className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-blue-600 to-blue-700 text-white text-center py-1 text-xs font-medium shadow-lg">
          ✏️ Đang chỉnh sửa — Click vào text hoặc ảnh để thay đổi
        </div>
      )}

      {/* Floating toolbar */}
      <div
        className={`fixed z-[9999] transition-all duration-300 ${
          editMode ? 'top-8' : 'top-4'
        } right-4 flex items-center gap-2`}
      >
        {/* Toggle edit mode */}
        <button
          onClick={() => setEditMode(!editMode)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl shadow-xl text-sm font-medium transition-all border ${
            editMode
              ? 'bg-blue-600 text-white border-blue-500 hover:bg-blue-700 shadow-blue-200'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:shadow-lg'
          }`}
        >
          <span className="text-base">{editMode ? '✅' : '✏️'}</span>
          <span className="hidden sm:inline">
            {editMode ? 'Xong chỉnh sửa' : 'Chỉnh sửa'}
          </span>
        </button>

        {/* Quick links when edit mode */}
        {editMode && (
          <>
            <a
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 shadow-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
              title="Công cụ admin"
            >
              <span>🔧</span>
              <span className="hidden sm:inline">Tools</span>
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 shadow-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
              title="Đăng xuất"
            >
              <span>🚪</span>
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </>
        )}
      </div>
    </>
  );
}
