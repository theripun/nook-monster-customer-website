"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Trophy, Play, RotateCcw } from 'lucide-react';

// Base physics constants (tuned for ~600px height)
const BASE_GRAVITY = 0.5;
const BASE_JUMP_FORCE = -8;
const BASE_PIPE_SPEED = 3.5;
const PIPE_WIDTH = 80;
const BIRD_RADIUS = 16;
const PIPE_GAP = 200; // slightly wider for full screen

type GameState = 'START' | 'PLAYING' | 'GAMEOVER';

interface Pipe {
  x: number;
  topHeight: number;
  passed: boolean;
}

const getAudioContext = () => {
  // @ts-ignore
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  // @ts-ignore
  if (!window.nookAudioCtx) {
    // @ts-ignore
    window.nookAudioCtx = new AudioContext();
  }
  // @ts-ignore
  return window.nookAudioCtx;
};

const playJumpSound = () => {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) { }
};

const playScoreSound = () => {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) { }
};

const playHitSound = () => {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) { }
};

export default function FlippyGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Dimensions
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Game variables that need to persist across frames
  const birdY = useRef(0);
  const birdVelocity = useRef(0);
  const pipes = useRef<Pipe[]>([]);
  const frameRef = useRef<number>(0);
  const gameRef = useRef<GameState>('START');
  const scoreRef = useRef(0);
  const bgImage = useRef<HTMLImageElement | null>(null);

  // High score init & background load
  useEffect(() => {
    const saved = localStorage.getItem('nookArcadeHighScore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
    const img = new Image();
    img.src = '/wallpaper/6.jpg';
    img.onload = () => {
      bgImage.current = img;
    };
  }, []);

  // Update refs when state changes
  useEffect(() => { gameRef.current = gameState; }, [gameState]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  // Handle Resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setDimensions({ width: clientWidth, height: clientHeight });
        // Set initial bird pos if in start
        if (gameRef.current === 'START' && birdY.current === 0) {
          birdY.current = clientHeight / 2;
        }
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const initGame = () => {
    birdY.current = dimensions.height / 2;
    birdVelocity.current = 0;
    pipes.current = [];
    setScore(0);
    setGameState('PLAYING');
  };

  const jump = () => {
    if (gameRef.current === 'START') {
      initGame();
      playJumpSound();
    } else if (gameRef.current === 'PLAYING') {
      const scale = Math.max(1, dimensions.height / 600);
      birdVelocity.current = BASE_JUMP_FORCE * scale;
      playJumpSound();
    } else if (gameRef.current === 'GAMEOVER') {
      initGame();
      playJumpSound();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dimensions.height]);

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0 || dimensions.height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // We can scale the physics based on height, assuming base height of 600
    const scale = Math.max(1, dimensions.height / 600);
    const GRAVITY = BASE_GRAVITY * scale;
    const PIPE_SPEED = BASE_PIPE_SPEED * (dimensions.width / 400) * 0.5; // Scale speed a bit by width so it crosses screen consistently
    const ACTUAL_PIPE_SPEED = Math.min(PIPE_SPEED, 8); // Cap speed

    let frames = 0;

    const spawnPipe = () => {
      const minHeight = 80;
      const maxHeight = dimensions.height - PIPE_GAP - minHeight;
      const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
      pipes.current.push({ x: dimensions.width, topHeight, passed: false });
    };

    const drawBird = (y: number, velocity: number) => {
      ctx.save();
      const birdX = dimensions.width * 0.2; // 20% from left
      ctx.translate(birdX, y);

      const rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (velocity * 0.05)));
      ctx.rotate(rotation);

      // Glowing aura
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS + 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 148, 116, 0.3)';
      ctx.fill();

      // Core bird
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#00f2be';
      ctx.shadowColor = '#009474';
      ctx.shadowBlur = 20;
      ctx.fill();

      // Inner core
      ctx.beginPath();
      ctx.arc(3, -3, BIRD_RADIUS / 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.restore();
    };

    const drawPipes = () => {
      pipes.current.forEach(pipe => {
        // Draw top pipe
        const gradTop = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
        gradTop.addColorStop(0, '#004a3a');
        gradTop.addColorStop(0.5, '#009474');
        gradTop.addColorStop(1, '#002a20');

        ctx.fillStyle = gradTop;
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 0;
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);

        // Pipe cap top
        ctx.fillStyle = '#00f2be';
        ctx.fillRect(pipe.x - 4, pipe.topHeight - 20, PIPE_WIDTH + 8, 20);

        // Draw bottom pipe
        const bottomY = pipe.topHeight + PIPE_GAP;
        const bottomHeight = dimensions.height - bottomY;

        const gradBot = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
        gradBot.addColorStop(0, '#004a3a');
        gradBot.addColorStop(0.5, '#009474');
        gradBot.addColorStop(1, '#002a20');

        ctx.fillStyle = gradBot;
        ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, bottomHeight);

        // Pipe cap bottom
        ctx.fillStyle = '#00f2be';
        ctx.fillRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 20);
      });
    };

    const drawBackground = () => {
      if (bgImage.current) {
        ctx.save();
        ctx.filter = 'blur(4px) brightness(0.6)';

        const imgRatio = bgImage.current.width / bgImage.current.height;
        const canvasRatio = dimensions.width / dimensions.height;
        let drawWidth = dimensions.width;
        let drawHeight = dimensions.height;
        let offsetX = 0;
        let offsetY = 0;

        if (imgRatio > canvasRatio) {
          drawWidth = dimensions.height * imgRatio;
          offsetX = (dimensions.width - drawWidth) / 2;
        } else {
          drawHeight = dimensions.width / imgRatio;
          offsetY = (dimensions.height - drawHeight) / 2;
        }

        ctx.drawImage(bgImage.current, offsetX, offsetY, drawWidth, drawHeight);
        ctx.restore();
      } else {
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, dimensions.width, dimensions.height);
      }
    };

    const gameOver = () => {
      setGameState('GAMEOVER');
      if (scoreRef.current > highScore) {
        setHighScore(scoreRef.current);
        localStorage.setItem('nookArcadeHighScore', scoreRef.current.toString());
      }
    };

    const loop = () => {
      drawBackground();

      if (gameRef.current === 'PLAYING') {
        frames++;

        // Physics
        birdVelocity.current += GRAVITY;
        birdY.current += birdVelocity.current;

        // Calculate spawn rate based on screen width so they don't overlap too much
        // Approximately spawn a pipe every 2/3 of the screen crossing time
        const framesToCross = dimensions.width / ACTUAL_PIPE_SPEED;
        const spawnInterval = Math.max(80, Math.floor(framesToCross / 2.5));

        if (frames % spawnInterval === 0) {
          spawnPipe();
        }

        // Update pipes
        pipes.current.forEach((pipe) => {
          pipe.x -= ACTUAL_PIPE_SPEED;

          // Score
          const birdX = dimensions.width * 0.2;

          if (!pipe.passed && pipe.x + PIPE_WIDTH < birdX) {
            pipe.passed = true;
            setScore(s => s + 1);
            playScoreSound();
          }

          // Collision detection
          const hitX = birdX + BIRD_RADIUS > pipe.x && birdX - BIRD_RADIUS < pipe.x + PIPE_WIDTH;
          const hitTop = birdY.current - BIRD_RADIUS < pipe.topHeight;
          const hitBot = birdY.current + BIRD_RADIUS > pipe.topHeight + PIPE_GAP;

          if (hitX && (hitTop || hitBot)) {
            playHitSound();
            gameOver();
          }
        });

        // Clean up off-screen pipes
        if (pipes.current.length > 0 && pipes.current[0].x + PIPE_WIDTH < 0) {
          pipes.current.shift();
        }

        // Ground / Ceiling collision
        if (birdY.current + BIRD_RADIUS > dimensions.height || birdY.current - BIRD_RADIUS < 0) {
          playHitSound();
          gameOver();
        }
      }

      // Draw
      drawPipes();

      // If game is in start mode and hasn't started, center the bird
      if (gameRef.current === 'START' && birdY.current === 0) {
        birdY.current = dimensions.height / 2;
      }

      drawBird(birdY.current, birdVelocity.current);

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, [dimensions, highScore]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative bg-black cursor-pointer group flex flex-col"
      onMouseDown={jump}
    >
      {/* Absolute floating score UI */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10 flex items-center justify-between w-full max-w-2xl px-8 pointer-events-none">
        <div className="flex flex-col items-center justify-center bg-black/50 backdrop-blur-md border-[3px] border-white/10 rounded-2xl w-32 py-2 shadow-2xl">
          <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest">Score</span>
          <span className="text-white text-4xl font-black">{score}</span>
        </div>

        <div className="flex flex-col items-center justify-center bg-black/50 backdrop-blur-md border-[3px] border-white/10 rounded-2xl w-32 py-2 shadow-2xl">
          <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest">Best</span>
          <span className="text-white text-4xl font-black">{highScore}</span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block flex-1 w-full h-full"
      />

      {/* Start Overlay */}
      {gameState === 'START' && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center transition-opacity z-20 pointer-events-none">
          <div className="w-24 h-24 rounded-full bg-[#fff]/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <Play className="w-12 h-12 text-[#fff] ml-2" />
          </div>
          <h2 className="text-white text-5xl font-black tracking-widest mb-4 drop-shadow-2xl">FLIPPY NOOK</h2>
          <p className="text-[#fff] text-sm font-medium bg-black/50 px-6 py-2 rounded-full border border-white/10 shadow-xl">
            Click or Press Space to Jump
          </p>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameState === 'GAMEOVER' && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center transition-opacity z-20 pointer-events-none">
          <h2 className="text-white text-6xl font-black tracking-widest mb-4">GAME OVER</h2>
          <p className="text-white/90 text-xl font-bold uppercase tracking-widest mb-12 bg-black/40 px-8 py-3 rounded-2xl border border-white/5">
            Final Score: <span className="text-white font-black">{score}</span>
          </p>

          <button
            className="flex items-center gap-3 bg-white text-black hover:bg-gray-200 px-8 py-4 rounded-full font-black text-sm transition-colors uppercase tracking-widest shadow-[0_0_20px_rgba(255,255,255,0.3)] pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              initGame();
            }}
          >
            <RotateCcw className="w-5 h-5" /> Play Again
          </button>
        </div>
      )}
    </div>
  );
}
