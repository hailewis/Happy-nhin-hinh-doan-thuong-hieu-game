import React from 'react';
import type { Theme, Level } from '../types';

interface ThemeSelectionViewProps {
  themes: Theme[];
  levels: Level[];
  onSelectTheme: (themeId: number) => void;
}

const ThemeSelectionView: React.FC<ThemeSelectionViewProps> = ({ themes, levels, onSelectTheme }) => {
  const getLevelCountForTheme = (themeId: number) => {
    return levels.filter(level => level.themeId === themeId).length;
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-200">Chọn một chủ đề để bắt đầu!</h2>
        <p className="text-gray-400 mt-2">Thử thách trí tuệ của bạn với những hình ảnh độc đáo.</p>
      </div>
      {themes.length > 0 ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes.map((theme) => {
                const levelCount = getLevelCountForTheme(theme.id);
                const isPlayable = levelCount > 0;
                return (
                    <div
                        key={theme.id}
                        onClick={() => isPlayable && onSelectTheme(theme.id)}
                        className={`bg-slate-800 rounded-xl p-6 shadow-lg transition-all transform hover:-translate-y-2 flex flex-col justify-between ${isPlayable ? 'cursor-pointer hover:shadow-indigo-500/50' : 'opacity-60'}`}
                    >
                        <div>
                            <h3 className="text-xl font-bold text-indigo-400 mb-2">{theme.name}</h3>
                            <p className="text-gray-400 text-sm mb-4 h-16">{theme.description}</p>
                        </div>
                        <div className={`mt-auto text-sm font-semibold rounded-full px-4 py-2 text-center ${isPlayable ? 'bg-green-600 text-white' : 'bg-slate-700 text-gray-400'}`}>
                            {isPlayable ? `${levelCount} màn chơi` : 'Sắp ra mắt'}
                        </div>
                    </div>
                );
            })}
        </div>
      ) : (
           <div className="flex flex-col items-center justify-center h-[40vh] bg-slate-800 rounded-lg p-8">
                <h2 className="text-2xl font-semibold mb-4 text-gray-300">Chưa có chủ đề nào!</h2>
                <p className="text-gray-400">Hãy vào mục "Admin" để tạo chủ đề mới cho trò chơi.</p>
            </div>
      )}
    </div>
  );
};

export default ThemeSelectionView;
