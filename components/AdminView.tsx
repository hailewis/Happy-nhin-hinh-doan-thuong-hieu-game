import React, { useState } from 'react';
import type { Theme, Level } from '../types';

interface AdminViewProps {
  themes: Theme[];
  onAddTheme: (theme: Omit<Theme, 'id'>) => void;
  levels: Level[];
  onDeleteLevel: (levelId: number) => void;
  onEditLevel: (levelId: number) => void;
}

const AdminView: React.FC<AdminViewProps> = ({ themes, onAddTheme, levels, onDeleteLevel, onEditLevel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAddTheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && description) {
      onAddTheme({ name, description });
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Tạo Chủ Đề Mới</h2>
        <form onSubmit={handleAddTheme} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên chủ đề"
            className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn về chủ đề"
            rows={3}
            className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
          />
          <button
            type="submit"
            className="w-full py-3 px-4 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-all transform hover:scale-105"
          >
            Thêm Chủ Đề
          </button>
        </form>
      </div>

       <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Quản Lý Màn Chơi</h2>
        {levels.length > 0 ? (
            <div className="space-y-6 text-left">
                {themes.map(theme => {
                    const themeLevels = levels.filter(l => l.themeId === theme.id);
                    if (themeLevels.length === 0) return null;
                    return (
                        <div key={theme.id}>
                            <h3 className="text-xl font-semibold text-gray-300 border-b-2 border-slate-700 pb-2 mb-3">{theme.name}</h3>
                            <ul className="space-y-3">
                                {themeLevels.map(level => (
                                    <li key={level.id} className="bg-slate-700 p-3 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <img src={level.originalImage} alt={level.answer} className="w-16 h-16 object-cover rounded-md" />
                                            <span className="font-mono text-lg text-gray-200">{level.answer}</span>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button onClick={() => onEditLevel(level.id)} className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-500 transition">Sửa</button>
                                            <button 
                                                onClick={() => {
                                                    if (window.confirm('Bạn có chắc chắn muốn xóa màn chơi này không? Hành động này không thể hoàn tác.')) {
                                                        onDeleteLevel(level.id);
                                                    }
                                                }} 
                                                className="px-3 py-1 bg-red-600 text-white text-sm font-semibold rounded-md hover:bg-red-500 transition"
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )
                })}
            </div>
        ) : (
            <p className="text-gray-400">Chưa có màn chơi nào được tạo.</p>
        )}
       </div>

      <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Danh Sách Chủ Đề Hiện Có</h2>
        {themes.length > 0 ? (
          <ul className="space-y-3 text-left">
            {themes.map((theme) => (
              <li key={theme.id} className="bg-slate-700 p-4 rounded-lg">
                <h3 className="font-bold text-lg text-gray-200">{theme.name}</h3>
                <p className="text-gray-400">{theme.description}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400">Chưa có chủ đề nào được tạo.</p>
        )}
      </div>
    </div>
  );
};

export default AdminView;