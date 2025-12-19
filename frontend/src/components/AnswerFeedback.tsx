// AnswerFeedback.tsx - Feedback animation saat jawaban benar/salah
import React, { useEffect, useState } from 'react';

interface AnswerFeedbackProps {
  isCorrect: boolean | null;
  points: number;
  onClose: () => void;
}

export const AnswerFeedback: React.FC<AnswerFeedbackProps> = ({
  isCorrect,
  points,
  onClose
}) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isCorrect !== null) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(onClose, 300);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isCorrect, onClose]);

  if (isCorrect === null || !show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      
      {/* Feedback Card */}
      <div className={`
        relative z-10 transform transition-all duration-500
        ${show ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}
      `}>
        <div className={`
          px-12 py-8 rounded-3xl shadow-2xl border-4
          ${isCorrect 
            ? 'bg-gradient-to-br from-green-500 to-emerald-600 border-green-300' 
            : 'bg-gradient-to-br from-red-500 to-rose-600 border-red-300'
          }
        `}>
          {/* Icon */}
          <div className="text-center mb-4">
            <div className="text-8xl mb-2 animate-bounce">
              {isCorrect ? '🎉' : '😢'}
            </div>
            <div className="text-white font-bold text-4xl">
              {isCorrect ? 'BENAR!' : 'SALAH!'}
            </div>
          </div>
          
          {/* Points */}
          {isCorrect && points > 0 && (
            <div className="text-center">
              <div className="text-yellow-300 font-bold text-3xl animate-pulse">
                +{points} Poin
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Confetti for correct answer */}
      {isCorrect && (
        <div className="fixed inset-0 pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10%',
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random()}s`
              }}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'][Math.floor(Math.random() * 6)]
                }}
              />
            </div>
          ))}
        </div>
      )}
      
      <style jsx>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti linear forwards;
        }
      `}</style>
    </div>
  );
};
