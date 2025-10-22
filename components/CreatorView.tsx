import React, { useState, useEffect } from 'react';
import type { Level, Theme } from '../types';
import { fileToBase64 } from '../utils/fileUtils';

interface CreatorViewProps {
  onAddLevel: (level: Omit<Level, 'id'>) => void;
  onUpdateLevel: (level: Level) => void;
  onCancelEdit: () => void;
  themes: Theme[];
  editingLevel: Level | null;
}

const CreatorView: React.FC<CreatorViewProps> = ({ onAddLevel, themes, editingLevel, onUpdateLevel, onCancelEdit }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string>('');
  const [selectedThemeId, setSelectedThemeId] = useState<number | ''>('');
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!editingLevel;

  useEffect(() => {
    if (isEditing) {
      setOriginalImage(editingLevel.originalImage);
      setAnswer(editingLevel.answer);
      setSelectedThemeId(editingLevel.themeId);
    } else {
      // Reset form when switching from editing to creating, or on initial load
      setOriginalImage(null);
      setAnswer('');
      setSelectedThemeId(themes[0]?.id || '');
    }
  }, [editingLevel, themes]);


  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const base64 = await fileToBase64(e.target.files[0]);
        setOriginalImage(base64);
        setError(null);
      } catch (err) {
        setError('Không thể tải hình ảnh lên.');
      }
    }
  };

  const handleSave = () => {
    if (!originalImage || !answer || !selectedThemeId) {
      setError('Vui lòng tải ảnh, nhập đáp án và chọn chủ đề.');
      return;
    }

    if (isEditing) {
        onUpdateLevel({ ...editingLevel, originalImage, answer, themeId: selectedThemeId as number });
    } else {
        onAddLevel({ originalImage, answer, themeId: selectedThemeId as number });
    }
  };

  if (themes.length === 0) {
    return (
      <div className="bg-slate-800 rounded-xl p-8 shadow-2xl text-center">
        <h2 className="text-2xl font-bold mb-4 text-yellow-400">Chưa có chủ đề nào!</h2>
        <p className="text-gray-300">Vui lòng vào mục "Admin" để tạo chủ đề trước khi tạo màn chơi.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">{isEditing ? 'Chỉnh Sửa Màn Chơi' : 'Bước 1: Tải Ảnh Gốc'}</h2>
        <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center">
            <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="block w-full text-sm text-slate-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-50 file:text-indigo-700
                    hover:file:bg-indigo-100"
            />
        </div>
      </div>

      {originalImage && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
          <h2 className="text-2xl font-bold mb-4 text-indigo-400">{isEditing ? 'Cập Nhật Thông Tin' : 'Bước 2: Hoàn Tất Màn Chơi'}</h2>
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="font-semibold mb-2 text-center text-gray-300">Ảnh Gốc</h3>
              <img src={originalImage} alt="Original" className="rounded-lg shadow-md w-full h-auto object-contain max-h-80" />
            </div>
            <div className="space-y-4">
               <select
                value={selectedThemeId}
                onChange={(e) => setSelectedThemeId(Number(e.target.value))}
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              >
                <option value="" disabled>-- Chọn chủ đề --</option>
                {themes.map(theme => (
                  <option key={theme.id} value={theme.id}>{theme.name}</option>
                ))}
              </select>
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value.toUpperCase())}
                placeholder="Nhập tên/đáp án của hình ảnh"
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition text-center text-xl font-mono tracking-widest"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                 {isEditing && (
                    <button
                        onClick={onCancelEdit}
                        className="w-full py-3 px-4 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-500 transition-all"
                    >
                        Hủy
                    </button>
                 )}
                 <button
                    onClick={handleSave}
                    className="w-full py-3 px-4 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-all transform hover:scale-105"
                  >
                    {isEditing ? 'Lưu Thay Đổi' : 'Lưu Màn Chơi'}
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative" role="alert">
        <strong className="font-bold">Lỗi! </strong>
        <span className="block sm:inline">{error}</span>
      </div>}
    </div>
  );
};

export default CreatorView;