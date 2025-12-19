// SimpleGamification.tsx - Simple visible gamification overlay
import React from 'react';

interface SimpleGamificationProps {
  currentQuestion: number;
  totalQuestions: number;
  score: number;
  streak: number;
  timeRemaining: number;
  powerUps: Array<{ type: string; count: number; icon: string }>;
  onUsePowerUp: (type: string) => void;
  doubleScoreActive?: boolean;
}

export const SimpleGamification: React.FC<SimpleGamificationProps> = ({
  currentQuestion,
  totalQuestions,
  score,
  streak,
  timeRemaining,
  powerUps,
  onUsePowerUp,
  doubleScoreActive = false
}) => {
  return (
    <div className="mb-3 space-y-2 relative z-50">
      {/* Double Score Active Indicator */}
      {doubleScoreActive && (
        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-2 shadow-xl animate-pulse border border-yellow-300">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xl">⚡</span>
            <span className="text-white font-bold text-sm">DOUBLE SCORE AKTIF!</span>
            <span className="text-xl">⚡</span>
          </div>
          <p className="text-center text-yellow-100 text-xs mt-1">
            Jawaban benar berikutnya akan mendapat 2x poin!
          </p>
        </div>
      )}
      
      {/* Top Stats Bar */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-2 shadow-xl">
        <div className="flex items-center justify-between">
          {/* Left: Question Progress */}
          <div className="flex items-center gap-2">
            <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded">
              <span className="text-white font-bold text-xs">
                Soal {currentQuestion + 1}/{totalQuestions}
              </span>
            </div>
            
            {/* Streak */}
            {streak > 0 && (
              <div className="bg-orange-500/80 px-2 py-1 rounded flex items-center gap-1">
                <span className="text-lg">🔥</span>
                <span className="text-white font-bold text-xs">{streak}x</span>
              </div>
            )}
          </div>
          
          {/* Right: Score & Timer */}
          <div className="flex items-center gap-2">
            {/* Timer */}
            <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded flex items-center gap-1">
              <span className="text-lg">⏱️</span>
              <span className="text-white font-bold text-xs">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
            
            {/* Score */}
            <div className="bg-yellow-500/80 px-2 py-1 rounded flex items-center gap-1">
              <span className="text-lg">⭐</span>
              <span className="text-white font-bold text-sm">{score}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Power-ups Bar */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg p-2 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-cyan-300 font-bold text-sm flex items-center gap-1">
            <span className="text-lg">⚡</span>
            Power-Ups
          </h3>
          
          <div className="flex gap-2">
            {powerUps.map((powerUp, index) => (
              <button
                key={index}
                onClick={() => onUsePowerUp(powerUp.type)}
                disabled={powerUp.count === 0}
                className={`
                  relative px-2 py-1 rounded font-bold transition-all duration-200
                  flex items-center gap-1 border text-xs
                  ${powerUp.count > 0 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 hover:scale-105 hover:shadow-xl cursor-pointer' 
                    : 'bg-gray-700 border-gray-600 opacity-50 cursor-not-allowed'
                  }
                `}
              >
                <span className="text-base">{powerUp.icon}</span>
                <span className="text-white text-xs">{powerUp.type}</span>
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {powerUp.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden shadow-inner">
        <div 
          className="h-full bg-gradient-to-r from-green-400 via-cyan-400 to-blue-500 transition-all duration-500 shadow-lg"
          style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
        >
          <div className="h-full w-full animate-pulse bg-white/20"></div>
        </div>
      </div>
    </div>
  );
};
