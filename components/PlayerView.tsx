import React, { useState, useEffect, useRef } from 'react';
import type { Level } from '../types';
import { StarIcon } from './icons/StarIcon';
import { LoaderIcon } from './icons/LoaderIcon';

interface PlayerViewProps {
  levels: Level[];
  themeName: string;
  onBack: () => void;
  onToggleFavorite: (levelId: number) => void;
}

const PlayerView: React.FC<PlayerViewProps> = ({ levels, themeName, onBack, onToggleFavorite }) => {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isProcessing, setIsProcessing] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);


  const currentLevel = levels[currentLevelIndex];

  useEffect(() => {
    // This effect handles drawing the image for the current level
    setIsFinished(currentLevelIndex >= levels.length);
    setIsProcessing(true);

    if (!currentLevel) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const container = imageContainerRef.current;
    
    if (!ctx || !canvas || !container || !currentLevel.originalImage) {
        setIsProcessing(false);
        return;
    }

    const image = new Image();
    image.crossOrigin = 'Anonymous';
    image.src = currentLevel.originalImage;

    image.onload = () => {
        // Responsive canvas sizing
        const containerWidth = container.clientWidth;
        const aspectRatio = image.naturalHeight / image.naturalWidth;
        
        canvas.width = containerWidth;
        canvas.height = containerWidth * aspectRatio;
        
        // **FIX**: Always clear the canvas before drawing a new image for robustness
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw the original image scaled to fit the responsive canvas
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        const pixelationFactor = 0.05; // Smaller value = more pixelated
        
        const pixelateRect = (x: number, y: number, w: number, h: number) => {
             // Turn off smoothing for pixelated effect
            ctx.imageSmoothingEnabled = false;
            // Draw a tiny version of the rectangle onto itself
            ctx.drawImage(canvas, x, y, w, h, x, y, w * pixelationFactor, h * pixelationFactor);
            // Draw the tiny version back up to its original size
            ctx.drawImage(canvas, x, y, w * pixelationFactor, h * pixelationFactor, x, y, w, h);
        };
        
        const totalBlockCount = 8;
        const textMaskCount = 2; // Number of blocks shaped to cover text
        const randomBlockCount = totalBlockCount - textMaskCount;

        // Generate standard random blocks
        for (let i = 0; i < randomBlockCount; i++) {
            const rectW = (0.15 + Math.random() * 0.2) * canvas.width;
            const rectH = (0.15 + Math.random() * 0.2) * canvas.height;
            const rectX = Math.random() * (canvas.width - rectW);
            const rectY = Math.random() * (canvas.height - rectH);
            pixelateRect(rectX, rectY, rectW, rectH);
        }

        // Generate long, thin blocks to simulate text masking
        for (let i = 0; i < textMaskCount; i++) {
            const rectW = (0.4 + Math.random() * 0.5) * canvas.width; // 40% to 90% width
            const rectH = (0.05 + Math.random() * 0.1) * canvas.height; // 5% to 15% height
            const rectX = Math.random() * (canvas.width - rectW);
            const rectY = Math.random() * (canvas.height - rectH);
            pixelateRect(rectX, rectY, rectW, rectH);
        }

        // Restore for any other drawing operations
        ctx.imageSmoothingEnabled = true;
        setIsProcessing(false);
    };

    image.onerror = () => {
      console.error("Image failed to load for the canvas.");
      setIsProcessing(false);
    }

  }, [currentLevel]);

  const handleNextLevel = () => {
    if (currentLevelIndex < levels.length - 1) {
      // **FIX**: Reset revealed state *before* changing the level index.
      // This ensures the canvas is rendered and available for the useEffect of the next level.
      setIsRevealed(false); 
      setCurrentLevelIndex(i => i + 1);
    } else {
      setIsFinished(true);
    }
  };
  
  const handleRevealAnswer = () => {
      setIsRevealed(true);
      if (currentLevelIndex === levels.length - 1) {
        setIsFinished(true);
      }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl relative space-y-4">
      <button onClick={onBack} className="absolute top-4 left-4 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
        &larr; Chọn chủ đề
      </button>

      <div className="absolute top-4 right-4 cursor-pointer z-10" onClick={() => onToggleFavorite(currentLevel.id)}>
          <StarIcon active={!!currentLevel.isFavorite} />
      </div>

      <div className="text-center pt-8">
        <h2 className="text-2xl font-bold text-indigo-300">{themeName}</h2>
        <p className="font-semibold mt-2">Màn: <span className="text-indigo-400">{currentLevelIndex + 1}/{levels.length}</span></p>
      </div>

      {!isRevealed ? (
        <div className="py-4 text-center space-y-4">
          <h3 className="text-lg font-semibold text-gray-300">Đây là hình gì?</h3>
          <div ref={imageContainerRef} className="relative w-full min-h-[10rem] flex items-center justify-center">
             {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-700/50 rounded-lg z-10">
                    <LoaderIcon />
                </div>
            )}
             <canvas 
                ref={canvasRef} 
                className="rounded-lg shadow-lg max-w-full max-h-96"
                style={{ visibility: isProcessing ? 'hidden' : 'visible' }}
            />
          </div>
          
          <div className="flex justify-center items-center mt-4">
            <button 
                onClick={handleRevealAnswer} 
                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:scale-100 disabled:cursor-not-allowed"
                disabled={isProcessing}
            >
              Hiện Câu Trả Lời
            </button>
          </div>
        </div>
      ) : (
        <div className="py-4 text-center space-y-4">
          <img src={currentLevel.originalImage} alt="Original" className="mx-auto rounded-lg shadow-md max-h-80 md:max-h-96 object-contain" />
          <div className="mt-4">
            <h3 className="text-xl font-semibold text-gray-400">Đáp án là:</h3>
            <p className="text-3xl font-bold text-yellow-400 tracking-wider">{currentLevel.answer}</p>
          </div>
           <div className="text-center mt-6">
            {!isFinished ? (
                 <button onClick={handleNextLevel} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-transform transform hover:scale-105">
                    Màn tiếp theo &rarr;
                </button>
            ) : (
                <div className="space-y-3">
                    <p className="text-2xl font-bold text-yellow-400">Chúc mừng bạn đã hoàn thành chủ đề!</p>
                     <button onClick={onBack} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-transform transform hover:scale-105">
                        Chọn chủ đề khác
                    </button>
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerView;