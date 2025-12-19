// QuizGamification.tsx - Overlay gamification untuk quiz seperti Quizizz/Duolingo
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuizGamificationProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  score: number;
  streak: number;
  isCorrect?: boolean;
  points?: number;
  onAnswered?: () => void;
}

export const QuizGamification: React.FC<QuizGamificationProps> = ({
  currentQuestionIndex,
  totalQuestions,
  score,
  streak,
  isCorrect,
  points,
  onAnswered
}) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [showStreak, setShowStreak] = useState(false);
  const [comboMultiplier, setComboMultiplier] = useState(1);

  useEffect(() => {
    if (isCorrect !== undefined) {
      setShowFeedback(true);
      
      // Calculate combo multiplier based on streak
      if (streak >= 5) setComboMultiplier(3);
      else if (streak >= 3) setComboMultiplier(2);
      else setComboMultiplier(1);
      
      // Show streak animation for 3+ streak
      if (streak >= 3) {
        setShowStreak(true);
        setTimeout(() => setShowStreak(false), 2000);
      }
      
      // Hide feedback after 2 seconds
      setTimeout(() => {
        setShowFeedback(false);
        onAnswered?.();
      }, 2000);
    }
  }, [isCorrect, streak, onAnswered]);

  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  return (
    <>
      {/* Top Bar - Progress & Score */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-gradient-to-r from-purple-900/95 to-blue-900/95 backdrop-blur-lg shadow-2xl border-b border-cyan-500/30">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            {/* Question Counter */}
            <div className="flex items-center gap-3">
              <div className="bg-cyan-500/20 px-4 py-2 rounded-full border border-cyan-400/50">
                <span className="text-cyan-300 font-bold">
                  {currentQuestionIndex + 1}/{totalQuestions}
                </span>
              </div>
              
              {/* Streak Indicator */}
              {streak > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 bg-orange-500/20 px-4 py-2 rounded-full border border-orange-400/50"
                >
                  <span className="text-2xl">🔥</span>
                  <span className="text-orange-300 font-bold">{streak} Streak</span>
                </motion.div>
              )}
              
              {/* Combo Multiplier */}
              {comboMultiplier > 1 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-yellow-500/20 px-4 py-2 rounded-full border border-yellow-400/50"
                >
                  <span className="text-yellow-300 font-bold">x{comboMultiplier} Combo!</span>
                </motion.div>
              )}
            </div>
            
            {/* Score */}
            <motion.div
              key={score}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2 rounded-full border border-cyan-400/50"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">⭐</span>
                <span className="text-white font-bold text-xl">{score}</span>
              </div>
            </motion.div>
          </div>
          
          {/* Progress Bar */}
          <div className="relative w-full h-3 bg-gray-700/50 rounded-full overflow-hidden border border-gray-600/50">
            <motion.div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
          </div>
        </div>
      </div>

      {/* Answer Feedback Animation */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              exit={{ y: -50 }}
              className={`${
                isCorrect
                  ? 'bg-green-500/90'
                  : 'bg-red-500/90'
              } backdrop-blur-xl rounded-3xl p-12 shadow-2xl border-4 ${
                isCorrect ? 'border-green-300' : 'border-red-300'
              }`}
            >
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                  className="text-9xl mb-4"
                >
                  {isCorrect ? '✅' : '❌'}
                </motion.div>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-6xl font-black text-white mb-4"
                >
                  {isCorrect ? 'CORRECT!' : 'OOPS!'}
                </motion.h2>
                {isCorrect && points && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-5xl font-bold text-yellow-300"
                  >
                    +{points * comboMultiplier} Points!
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Streak Celebration */}
      <AnimatePresence>
        {showStreak && streak >= 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -100 }}
            className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-gradient-to-r from-orange-500 to-red-500 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border-4 border-yellow-300">
              <div className="flex items-center gap-4">
                <span className="text-6xl animate-bounce">🔥</span>
                <div>
                  <div className="text-3xl font-black text-white">
                    {streak} STREAK!
                  </div>
                  <div className="text-xl text-yellow-200">
                    You're on fire! 🚀
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Particles Effect */}
      {isCorrect && showFeedback && (
        <div className="fixed inset-0 z-40 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                opacity: 1,
                x: Math.random() * window.innerWidth,
                y: window.innerHeight,
                scale: Math.random() * 0.5 + 0.5
              }}
              animate={{
                opacity: 0,
                y: -100,
                x: Math.random() * window.innerWidth,
              }}
              transition={{
                duration: Math.random() * 2 + 1,
                ease: "easeOut"
              }}
              className="absolute text-4xl"
            >
              {['⭐', '✨', '🎉', '💫', '🌟'][Math.floor(Math.random() * 5)]}
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
};

// Power-ups Component
export const PowerUpsBar: React.FC<{
  powerUps: { type: string; count: number; icon: string }[];
  onUsePowerUp: (type: string) => void;
}> = ({ powerUps, onUsePowerUp }) => {
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40">
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-cyan-500/30">
        <div className="flex gap-3">
          {powerUps.map((powerUp) => (
            <motion.button
              key={powerUp.type}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => powerUp.count > 0 && onUsePowerUp(powerUp.type)}
              disabled={powerUp.count === 0}
              className={`relative px-6 py-3 rounded-xl font-bold transition-all ${
                powerUp.count > 0
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/50'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{powerUp.icon}</span>
                <span>{powerUp.type}</span>
              </div>
              {powerUp.count > 0 && (
                <div className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                  {powerUp.count}
                </div>
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Leaderboard Mini Widget
export const LeaderboardWidget: React.FC<{
  userRank: number;
  userScore: number;
  topUsers: { name: string; score: number; avatar: string }[];
}> = ({ userRank, userScore, topUsers }) => {
  return (
    <motion.div
      initial={{ x: 300 }}
      animate={{ x: 0 }}
      className="fixed top-24 right-6 z-40 w-64"
    >
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-cyan-500/30">
        <h3 className="text-cyan-300 font-bold mb-3 flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          Live Leaderboard
        </h3>
        <div className="space-y-2">
          {topUsers.map((user, index) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-2"
            >
              <span className={`text-lg ${
                index === 0 ? 'text-yellow-400' :
                index === 1 ? 'text-gray-400' :
                index === 2 ? 'text-orange-400' :
                'text-gray-500'
              }`}>
                #{index + 1}
              </span>
              <span className="text-2xl">{user.avatar}</span>
              <div className="flex-1">
                <div className="text-white text-sm font-semibold">{user.name}</div>
                <div className="text-cyan-300 text-xs">{user.score} pts</div>
              </div>
            </div>
          ))}
          
          {/* User's Rank */}
          <div className="mt-3 pt-3 border-t border-gray-700">
            <div className="flex items-center gap-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-lg p-2 border border-cyan-500/50">
              <span className="text-cyan-300 font-bold">#{userRank}</span>
              <span className="text-2xl">😎</span>
              <div className="flex-1">
                <div className="text-white text-sm font-semibold">You</div>
                <div className="text-cyan-300 text-xs">{userScore} pts</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
