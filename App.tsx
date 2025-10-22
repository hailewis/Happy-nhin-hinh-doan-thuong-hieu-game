import React, { useState } from 'react';
import CreatorView from './components/CreatorView';
import PlayerView from './components/PlayerView';
import AdminView from './components/AdminView';
import ThemeSelectionView from './components/ThemeSelectionView';
import type { Level, Theme } from './types';

enum GameView {
  THEME_SELECTION,
  PLAYER,
  CREATOR,
  ADMIN,
}

const initialThemes: Theme[] = [
    { id: 1, name: "Động Vật Vui Nhộn", description: "Đoán tên các con vật qua những hình ảnh ngộ nghĩnh, hài hước." },
    { id: 2, name: "Vật Dụng Thường Ngày", description: "Những đồ vật quen thuộc bỗng trở nên lạ lẫm, liệu bạn có nhận ra?" },
    { id: 3, name: "Siêu Anh Hùng", description: "Bạn có phải là fan cứng của vũ trụ siêu anh hùng không? Thử ngay!" }
];

function App() {
  const [levels, setLevels] = useState<Level[]>([]);
  const [themes, setThemes] = useState<Theme[]>(initialThemes);
  const [view, setView] = useState<GameView>(GameView.THEME_SELECTION);
  const [selectedThemeId, setSelectedThemeId] = useState<number | null>(null);
  const [editingLevel, setEditingLevel] = useState<Level | null>(null);

  const addLevel = (newLevel: Omit<Level, 'id'>) => {
    setLevels(prevLevels => [...prevLevels, { ...newLevel, id: Date.now() }]);
    alert('Đã thêm màn chơi mới thành công!');
    setView(GameView.ADMIN);
  };

  const handleUpdateLevel = (updatedLevel: Level) => {
    setLevels(prevLevels =>
        prevLevels.map(level => (level.id === updatedLevel.id ? updatedLevel : level))
    );
    setEditingLevel(null);
    setView(GameView.ADMIN);
    alert('Đã cập nhật màn chơi thành công!');
  };

  const handleEditLevel = (levelId: number) => {
    const levelToEdit = levels.find(l => l.id === levelId);
    if (levelToEdit) {
        setEditingLevel(levelToEdit);
        setView(GameView.CREATOR);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingLevel(null);
    setView(GameView.ADMIN);
  };

  const addTheme = (newTheme: Omit<Theme, 'id'>) => {
    setThemes(prevThemes => [...prevThemes, { ...newTheme, id: Date.now() }]);
  };

  const deleteLevel = (levelId: number) => {
    setLevels(prevLevels => prevLevels.filter(level => level.id !== levelId));
  };
  
  const toggleFavoriteLevel = (levelId: number) => {
    setLevels(prevLevels =>
      prevLevels.map(level =>
        level.id === levelId ? { ...level, isFavorite: !level.isFavorite } : level
      )
    );
  };

  const selectTheme = (themeId: number) => {
    setSelectedThemeId(themeId);
    setView(GameView.PLAYER);
  };

  const backToThemeSelection = () => {
    setSelectedThemeId(null);
    setEditingLevel(null); // Ensure editing state is cleared
    setView(GameView.THEME_SELECTION);
  };
  
  const changeView = (newView: GameView) => {
      if (newView !== GameView.CREATOR) {
          setEditingLevel(null);
      }
      setView(newView);
  }

  const ViewSwitcher = () => (
    <div className="absolute top-4 left-4 z-10">
      <div className="flex space-x-2 rounded-lg bg-slate-800 p-1 shadow-lg">
        <button
          onClick={() => changeView(GameView.THEME_SELECTION)}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
            view === GameView.THEME_SELECTION || view === GameView.PLAYER ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-slate-700'
          }`}
        >
          Chơi
        </button>
        <button
          onClick={() => changeView(GameView.CREATOR)}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
            view === GameView.CREATOR ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-slate-700'
          }`}
        >
          Tạo Màn Chơi
        </button>
        <button
          onClick={() => changeView(GameView.ADMIN)}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
            view === GameView.ADMIN ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-slate-700'
          }`}
        >
          Admin
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case GameView.PLAYER:
        const currentTheme = themes.find(t => t.id === selectedThemeId);
        const filteredLevels = levels.filter(l => l.themeId === selectedThemeId);
        if (filteredLevels.length === 0) {
            return (
                 <div className="flex flex-col items-center justify-center h-[50vh] bg-slate-800 rounded-lg p-8">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-300">Chủ đề này chưa có màn chơi!</h2>
                    <p className="text-gray-400 mb-6">Hãy tạo thêm màn chơi cho chủ đề này hoặc chọn chủ đề khác.</p>
                    <button
                      onClick={backToThemeSelection}
                      className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-transform transform hover:scale-105"
                    >
                      Quay lại
                    </button>
                </div>
            )
        }
        return <PlayerView levels={filteredLevels} themeName={currentTheme?.name || ''} onBack={backToThemeSelection} onToggleFavorite={toggleFavoriteLevel} />;
      case GameView.CREATOR:
        return <CreatorView onAddLevel={addLevel} themes={themes} editingLevel={editingLevel} onUpdateLevel={handleUpdateLevel} onCancelEdit={handleCancelEdit} />;
      case GameView.ADMIN:
        return <AdminView themes={themes} onAddTheme={addTheme} levels={levels} onDeleteLevel={deleteLevel} onEditLevel={handleEditLevel} />;
      case GameView.THEME_SELECTION:
      default:
        return <ThemeSelectionView themes={themes} levels={levels} onSelectTheme={selectTheme} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 font-sans p-4 relative">
      <div className="container mx-auto max-w-4xl text-center">
        <h1 className="text-4xl md:text-5xl font-bold my-8 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
          Nhìn Hình Đoán Thương Hiệu
        </h1>
        <ViewSwitcher />
        
        <div className="mt-20">
            {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default App;