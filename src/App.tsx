import { useState, useEffect, useCallback, useRef } from 'react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };
type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

const GRID_SIZE = 20;
const SPEEDS: Record<Difficulty, number> = {
  easy: 150,
  medium: 100,
  hard: 60,
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'آسان',
  medium: 'متوسط',
  hard: 'سخت',
};

function getRandomPosition(snake: Position[]): Position {
  let pos: Position;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some(seg => seg.x === pos.x && seg.y === pos.y));
  return pos;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snake-high-score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [showEatEffect, setShowEatEffect] = useState(false);
  const [showGameOverEffect, setShowGameOverEffect] = useState(false);

  const directionRef = useRef<Direction>('RIGHT');
  const gameLoopRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastDirectionRef = useRef<Direction>('RIGHT');

  const resetGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(getRandomPosition(initialSnake));
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    lastDirectionRef.current = 'RIGHT';
    setScore(0);
    setShowGameOverEffect(false);
  }, []);

  const startGame = useCallback(() => {
    resetGame();
    setGameState('playing');
  }, [resetGame]);

  const togglePause = useCallback(() => {
    if (gameState === 'playing') {
      setGameState('paused');
    } else if (gameState === 'paused') {
      setGameState('playing');
    }
  }, [gameState]);

  const changeDirection = useCallback((newDir: Direction) => {
    const opposites: Record<Direction, Direction> = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
    };
    if (opposites[newDir] !== lastDirectionRef.current) {
      directionRef.current = newDir;
      setDirection(newDir);
    }
  }, []);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }

    const speed = SPEEDS[difficulty];
    gameLoopRef.current = window.setInterval(() => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        const dir = directionRef.current;
        lastDirectionRef.current = dir;

        switch (dir) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameState('gameover');
          setShowGameOverEffect(true);
          setScore(prev => {
            const finalScore = prev;
            setHighScore(hs => {
              const newHigh = Math.max(hs, finalScore);
              localStorage.setItem('snake-high-score', String(newHigh));
              return newHigh;
            });
            return prev;
          });
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
          setGameState('gameover');
          setShowGameOverEffect(true);
          setScore(prev => {
            const finalScore = prev;
            setHighScore(hs => {
              const newHigh = Math.max(hs, finalScore);
              localStorage.setItem('snake-high-score', String(newHigh));
              return newHigh;
            });
            return prev;
          });
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Food collision
        if (head.x === food.x && head.y === food.y) {
          setScore(prev => prev + (difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 20));
          setFood(getRandomPosition(newSnake));
          setShowEatEffect(true);
          setTimeout(() => setShowEatEffect(false), 300);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
    };
  }, [gameState, difficulty, food]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'menu') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (gameState === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          changeDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          changeDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          changeDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          changeDirection('RIGHT');
          break;
        case ' ':
        case 'Escape':
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, changeDirection, togglePause, startGame]);

  // Touch controls (swipe)
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      const minSwipe = 30;

      if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        changeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        changeDirection(dy > 0 ? 'DOWN' : 'UP');
      }
      touchStartRef.current = null;
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [changeDirection]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid pattern
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Snake
    snake.forEach((segment, index) => {
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      const radius = cellSize * 0.4;

      if (index === 0) {
        // Head
        const gradient = ctx.createRadialGradient(
          x + cellSize / 2, y + cellSize / 2, 0,
          x + cellSize / 2, y + cellSize / 2, cellSize / 2
        );
        gradient.addColorStop(0, '#4ade80');
        gradient.addColorStop(1, '#16a34a');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, cellSize - 2, cellSize - 2, radius);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#ffffff';
        const eyeSize = cellSize * 0.15;
        let eye1X = x + cellSize * 0.3;
        let eye1Y = y + cellSize * 0.3;
        let eye2X = x + cellSize * 0.7;
        let eye2Y = y + cellSize * 0.3;

        switch (direction) {
          case 'UP':
            eye1X = x + cellSize * 0.3; eye1Y = y + cellSize * 0.3;
            eye2X = x + cellSize * 0.7; eye2Y = y + cellSize * 0.3;
            break;
          case 'DOWN':
            eye1X = x + cellSize * 0.3; eye1Y = y + cellSize * 0.7;
            eye2X = x + cellSize * 0.7; eye2Y = y + cellSize * 0.7;
            break;
          case 'LEFT':
            eye1X = x + cellSize * 0.3; eye1Y = y + cellSize * 0.3;
            eye2X = x + cellSize * 0.3; eye2Y = y + cellSize * 0.7;
            break;
          case 'RIGHT':
            eye1X = x + cellSize * 0.7; eye1Y = y + cellSize * 0.3;
            eye2X = x + cellSize * 0.7; eye2Y = y + cellSize * 0.7;
            break;
        }
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Pupils
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, eyeSize * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eye2X, eye2Y, eyeSize * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Body
        const alpha = 1 - (index / snake.length) * 0.4;
        ctx.fillStyle = `rgba(34, 197, 94, ${alpha})`;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, cellSize - 3, cellSize - 3, radius * 0.7);
        ctx.fill();
      }
    });

    // Food
    const foodX = food.x * cellSize;
    const foodY = food.y * cellSize;
    const foodGradient = ctx.createRadialGradient(
      foodX + cellSize / 2, foodY + cellSize / 2, 0,
      foodX + cellSize / 2, foodY + cellSize / 2, cellSize / 2
    );
    foodGradient.addColorStop(0, '#f87171');
    foodGradient.addColorStop(1, '#dc2626');
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(foodX + cellSize / 2, foodY + cellSize / 2, cellSize * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Food glow
    ctx.shadowColor = '#f87171';
    ctx.shadowBlur = showEatEffect ? 15 : 8;
    ctx.beginPath();
    ctx.arc(foodX + cellSize / 2, foodY + cellSize / 2, cellSize * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

  }, [snake, food, direction, showEatEffect]);



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4 select-none overflow-hidden">
      {/* Header */}
      <div className="w-full max-w-lg mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🐍</span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Snake Game</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-700/50 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-slate-600/50">
              <span className="text-xs text-slate-400">امتیاز</span>
              <p className="text-lg font-bold text-green-400 leading-tight">{score}</p>
            </div>
            <div className="bg-slate-700/50 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-slate-600/50">
              <span className="text-xs text-slate-400">رکورد</span>
              <p className="text-lg font-bold text-yellow-400 leading-tight">{highScore}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative w-full max-w-lg aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-green-900/20 border border-slate-700/50">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-full"
        />

        {/* Menu Overlay */}
        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center gap-6 animate-fadeIn">
            <div className="text-6xl animate-bounce">🐍</div>
            <h2 className="text-3xl font-bold text-white">بازی مار</h2>
            
            <div className="flex flex-col items-center gap-3">
              <p className="text-slate-400 text-sm">سطح دشواری را انتخاب کنید:</p>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                      difficulty === d
                        ? d === 'easy' ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                          : d === 'medium' ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/30'
                          : 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {DIFFICULTY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startGame}
              className="mt-4 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl text-lg shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 transition-all duration-200 active:scale-95"
            >
              شروع بازی
            </button>
            <p className="text-slate-500 text-xs">کلیدهای جهت‌دار یا WASD برای حرکت • Space برای مکث</p>
            <p className="text-slate-500 text-xs">در موبایل: با کشیدن انگشت جهت را تغییر دهید</p>
          </div>
        )}

        {/* Pause Overlay */}
        {gameState === 'paused' && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-fadeIn">
            <div className="text-5xl">⏸️</div>
            <h2 className="text-2xl font-bold text-white">مکث</h2>
            <button
              onClick={togglePause}
              className="px-6 py-2.5 bg-blue-500 text-white font-bold rounded-xl shadow-lg hover:bg-blue-600 transition-all duration-200 active:scale-95"
            >
              ادامه بازی
            </button>
            <button
              onClick={() => { resetGame(); setGameState('menu'); }}
              className="px-6 py-2 bg-slate-600 text-slate-200 rounded-xl hover:bg-slate-500 transition-all duration-200 active:scale-95"
            >
              منوی اصلی
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-fadeIn">
            <div className={`text-5xl ${showGameOverEffect ? 'animate-pulse' : ''}`}>💀</div>
            <h2 className="text-2xl font-bold text-red-400">بازی تمام شد!</h2>
            <div className="text-center">
              <p className="text-slate-300 text-lg">امتیاز شما: <span className="font-bold text-green-400">{score}</span></p>
              {score >= highScore && score > 0 && (
                <p className="text-yellow-400 text-sm mt-1 animate-pulse">🏆 رکورد جدید!</p>
              )}
            </div>
            <div className="flex gap-3 mt-2">
              <button
                onClick={startGame}
                className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all duration-200 active:scale-95"
              >
                تلاش دوباره
              </button>
              <button
                onClick={() => { resetGame(); setGameState('menu'); }}
                className="px-6 py-2.5 bg-slate-600 text-slate-200 rounded-xl hover:bg-slate-500 transition-all duration-200 active:scale-95"
              >
                منوی اصلی
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="w-full max-w-lg mt-4">
        {/* Action buttons */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-1 rounded-md">
              {DIFFICULTY_LABELS[difficulty]}
            </span>
            <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-1 rounded-md">
              طول: {snake.length}
            </span>
          </div>
          <div className="flex gap-2">
            {gameState === 'playing' && (
              <button
                onClick={togglePause}
                className="px-4 py-2 bg-slate-700/80 text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-600 transition-all duration-200 active:scale-95 border border-slate-600/50"
              >
                ⏸️ مکث
              </button>
            )}
            {gameState === 'playing' && (
              <button
                onClick={startGame}
                className="px-4 py-2 bg-slate-700/80 text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-600 transition-all duration-200 active:scale-95 border border-slate-600/50"
              >
                🔄 شروع مجدد
              </button>
            )}
          </div>
        </div>

        {/* Touch D-Pad for mobile */}
        <div className="flex flex-col items-center gap-1 md:hidden">
          <button
            onTouchStart={(e) => { e.preventDefault(); changeDirection('UP'); }}
            className="w-14 h-14 bg-slate-700/80 rounded-xl flex items-center justify-center text-2xl text-white active:bg-slate-600 transition-all duration-100 active:scale-90 border border-slate-600/50 shadow-lg"
          >
            ↑
          </button>
          <div className="flex gap-1">
            <button
              onTouchStart={(e) => { e.preventDefault(); changeDirection('LEFT'); }}
              className="w-14 h-14 bg-slate-700/80 rounded-xl flex items-center justify-center text-2xl text-white active:bg-slate-600 transition-all duration-100 active:scale-90 border border-slate-600/50 shadow-lg"
            >
              ←
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); togglePause(); }}
              className="w-14 h-14 bg-slate-600/80 rounded-xl flex items-center justify-center text-lg text-white active:bg-slate-500 transition-all duration-100 active:scale-90 border border-slate-500/50 shadow-lg"
            >
              {gameState === 'paused' ? '▶' : '⏸'}
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); changeDirection('RIGHT'); }}
              className="w-14 h-14 bg-slate-700/80 rounded-xl flex items-center justify-center text-2xl text-white active:bg-slate-600 transition-all duration-100 active:scale-90 border border-slate-600/50 shadow-lg"
            >
              →
            </button>
          </div>
          <button
            onTouchStart={(e) => { e.preventDefault(); changeDirection('DOWN'); }}
            className="w-14 h-14 bg-slate-700/80 rounded-xl flex items-center justify-center text-2xl text-white active:bg-slate-600 transition-all duration-100 active:scale-90 border border-slate-600/50 shadow-lg"
          >
            ↓
          </button>
        </div>

        {/* Desktop keyboard hints */}
        <div className="hidden md:flex justify-center gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
            <kbd className="px-2 py-1 bg-slate-700/50 rounded border border-slate-600/50 text-slate-300">↑↓←→</kbd>
            <span>حرکت</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
            <kbd className="px-2 py-1 bg-slate-700/50 rounded border border-slate-600/50 text-slate-300">Space</kbd>
            <span>مکث</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
            <kbd className="px-2 py-1 bg-slate-700/50 rounded border border-slate-600/50 text-slate-300">WASD</kbd>
            <span>حرکت</span>
          </div>
        </div>
      </div>
    </div>
  );
}
