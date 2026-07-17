"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Play, RotateCcw, Gamepad2 } from "lucide-react";

type Obstacle = {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type:
    | 'cactus_short'
    | 'cactus_tall'
    | 'bird'
    | 'spike_row'
    | 'block_stack'
    | 'floating_block';
};

let audioCtx: AudioContext | null = null;
let gameOverAudio: HTMLAudioElement | null = null;

const initAudio = () => {
  if (typeof window === 'undefined') return;

  if (!gameOverAudio) {
    gameOverAudio = new Audio('/music/faahhhhhh.mp3');
    gameOverAudio.preload = 'auto';
  }

  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

const playSound = (type: 'jump' | 'score' | 'die') => {
  if (type === 'die') {
    if (gameOverAudio) {
      gameOverAudio.currentTime = 0;
      gameOverAudio.play().catch(e => console.error("Error playing audio", e));
    } else {
      const audio = new Audio('/music/faahhhhhh.mp3');
      audio.play().catch(e => console.error("Error playing audio", e));
    }
    return;
  }

  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;

  if (type === 'jump') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'score') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.setValueAtTime(1200, now + 0.1);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
  }
};

export default function PromoCard() {
  const [showOverlay, setShowOverlay] = useState<'start' | 'gameover' | 'none'>('start');
  const [highScore, setHighScore] = useState(0);

  const dinoRef = useRef<HTMLDivElement>(null);
  const obstaclesRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const reqRef = useRef<number>(0);
  const updateRef = useRef<() => void>(() => {});

  const state = useRef({
    isPlaying: false,
    score: 0,
    speed: 4.5,
    dinoY: 0,
    dinoVy: 0,
    isJumping: false,
    jumpTimer: 0,
    obstacles: [] as Obstacle[],
    nextObstacleDist: 0,
    obstacleIdCounter: 0,
    isPressingJump: false,
    lastScoreMilestone: 0
  });

  const BASE_SPEED = 4.5;
  const MAX_SPEED = 12.5;
  const GRAVITY = 0.65;
  const JUMP_FORCE = 8.5;
  const MAX_JUMP_TIME = 14;

  const pushObstacle = useCallback((
    type: Obstacle['type'],
    x = 500,
  ) => {
    const s = state.current;
    s.obstacleIdCounter++;

    let width = 30;
    let height = 24;
    let y = 0;

    if (type === 'cactus_short') {
      width = Math.random() > 0.5 ? 20 : 32;
      height = Math.random() > 0.5 ? 30 : 22;
    } else if (type === 'cactus_tall') {
      width = 22;
      height = 45;
    } else if (type === 'bird') {
      width = 24;
      height = 20;
      y = Math.random() > 0.55 ? 45 : 15;
    } else if (type === 'spike_row') {
      width = 44;
      height = 16;
    } else if (type === 'block_stack') {
      width = 28;
      height = 54;
    } else if (type === 'floating_block') {
      width = 34;
      height = 18;
      y = 42;
    }

    s.obstacles.push({
      id: s.obstacleIdCounter,
      x,
      y,
      width,
      height,
      type
    });
  }, []);

  const spawnObstacle = useCallback(() => {
    const s = state.current;
    const difficulty = Math.min(1, s.score / 650);
    const rand = Math.random();
    let type: Obstacle['type'] = 'cactus_short';

    if (s.score > 520 && rand > 0.82) {
      type = 'floating_block';
    } else if (s.score > 420 && rand > 0.68) {
      type = 'block_stack';
    } else if (s.score > 300 && rand > 0.52) {
      type = 'spike_row';
    } else if (s.score > 140 && rand > 0.7) {
      type = 'bird';
    } else if (s.score > 120 && rand > 0.42) {
      type = 'cactus_tall';
    }

    pushObstacle(type);

    const comboChance = Math.min(0.34, Math.max(0, (s.score - 260) / 1400));
    if (Math.random() < comboChance) {
      const comboGap = 98 + Math.random() * 58 + Math.max(0, 8 - s.speed) * 4;
      const comboRoll = Math.random();

      if (comboRoll > 0.74 && s.score > 560) {
        pushObstacle('floating_block', 500 + comboGap);
      } else if (comboRoll > 0.42) {
        pushObstacle('spike_row', 500 + comboGap);
      } else {
        pushObstacle('cactus_short', 500 + comboGap);
      }
    }

    const minGap = 110 - difficulty * 34;
    const randomGap = 190 - difficulty * 92;
    const speedBuffer = Math.max(0, 9 - s.speed) * 18;
    s.nextObstacleDist =
      minGap + speedBuffer + Math.random() * Math.max(72, randomGap);
  }, [pushObstacle]);

  const obstacleMarkup = useCallback((obs: Obstacle) => {
    if (obs.type === 'bird') {
      return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; display:flex; align-items:center; justify-content:center; color: #6bf321ff;">
         <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/></svg>
      </div>`;
    }

    if (obs.type === 'cactus_tall') {
      return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; background:#f44336; border-radius: 4px 4px 0 0;"></div>`;
    }

    if (obs.type === 'spike_row') {
      return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; display:flex; align-items:flex-end; gap:2px;">
        <span style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:16px solid #fff;"></span>
        <span style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:16px solid #fff;"></span>
        <span style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:16px solid #fff;"></span>
      </div>`;
    }

    if (obs.type === 'block_stack') {
      return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; display:grid; grid-template-rows:repeat(3,1fr); gap:2px;">
        <span style="background:#f44336;border-radius:3px;"></span>
        <span style="background:#fff;border-radius:3px;"></span>
        <span style="background:#f44336;border-radius:3px;"></span>
      </div>`;
    }

    if (obs.type === 'floating_block') {
      return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; background:#009474; border:2px solid #6bf321ff; border-radius:4px; box-shadow:0 0 12px rgba(0,148,116,0.45);"></div>`;
    }

    return `<div style="position:absolute; bottom:${obs.y}px; left:${obs.x}px; width:${obs.width}px; height:${obs.height}px; background:#fff; border-radius: 4px 4px 0 0;"></div>`;
  }, []);

  const getSpeedForScore = useCallback((score: number) => {
    const elapsedSeconds = score / 6;
    const durationBoost = Math.floor(elapsedSeconds / 12) * 0.35;
    const scoreBoost = score / 180;
    return Math.min(MAX_SPEED, BASE_SPEED + durationBoost + scoreBoost);
  }, []);

  const endGame = useCallback(() => {
    const s = state.current;
    s.isPlaying = false;
    playSound('die');
    if (reqRef.current) cancelAnimationFrame(reqRef.current);

    setHighScore(prev => Math.max(prev, Math.floor(s.score)));
    setShowOverlay('gameover');
  }, []);

  const render = useCallback(() => {
    const s = state.current;

    if (scoreRef.current) {
      scoreRef.current.innerText = Math.floor(s.score).toString().padStart(5, '0');
    }

    if (speedRef.current) {
      speedRef.current.innerText = `${s.speed.toFixed(1)}x`;
    }

    if (dinoRef.current) {
      dinoRef.current.style.transform = `translateY(${-s.dinoY}px)`;
    }

    if (obstaclesRef.current) {
      let html = '';
      for (const obs of s.obstacles) {
        html += obstacleMarkup(obs);
      }
      obstaclesRef.current.innerHTML = html;
    }
  }, [obstacleMarkup]);

  const update = useCallback(() => {
    const s = state.current;
    if (!s.isPlaying) return;

    s.score += 0.1;
    s.speed = getSpeedForScore(s.score);

    const currentMilestone = Math.floor(s.score / 100);
    if (currentMilestone > s.lastScoreMilestone && currentMilestone > 0) {
      s.lastScoreMilestone = currentMilestone;
      playSound('score');
    }

    s.dinoY += s.dinoVy;
    s.dinoVy -= GRAVITY;

    if (s.isPressingJump) {
      if (!s.isJumping && s.dinoY <= 0) {
        s.isJumping = true;
        s.dinoVy = JUMP_FORCE;
        s.jumpTimer = 0;
        playSound('jump');
      } else if (s.isJumping && s.jumpTimer < MAX_JUMP_TIME) {
        s.dinoVy += 0.45; // Counteract gravity for longer jump
        s.jumpTimer++;
      }
    } else {
      s.isJumping = false;
    }

    if (s.dinoY < 0) {
      s.dinoY = 0;
      s.dinoVy = 0;
      s.isJumping = false;
    }

    s.nextObstacleDist -= s.speed;
    if (s.nextObstacleDist <= 0) {
      spawnObstacle();
    }

    for (let i = s.obstacles.length - 1; i >= 0; i--) {
      const obs = s.obstacles[i];
      obs.x -= s.speed;
      if (obs.x < -50) s.obstacles.splice(i, 1);
    }

    const tolerance = 5;
    const dinoHitbox = {
      left: 24 + tolerance,
      right: 24 + 32 - tolerance,
      bottom: s.dinoY + tolerance,
      top: s.dinoY + 32 - tolerance
    };

    for (const obs of s.obstacles) {
      const obsHitbox = {
        left: obs.x,
        right: obs.x + obs.width,
        bottom: obs.y,
        top: obs.y + obs.height
      };

      if (
        dinoHitbox.right > obsHitbox.left &&
        dinoHitbox.left < obsHitbox.right &&
        dinoHitbox.bottom < obsHitbox.top &&
        dinoHitbox.top > obsHitbox.bottom
      ) {
        endGame();
        return;
      }
    }

    render();
    reqRef.current = requestAnimationFrame(() => updateRef.current());
  }, [endGame, getSpeedForScore, render, spawnObstacle]);

  useEffect(() => {
    updateRef.current = update;
  }, [update]);

  // Handle Inputs
  const handleJumpPress = useCallback((e?: React.SyntheticEvent | KeyboardEvent) => {
    if (e && e.type !== 'keydown') e.preventDefault(); // Prevent scroll on touch
    state.current.isPressingJump = true;
  }, []);

  const handleJumpRelease = useCallback(() => {
    state.current.isPressingJump = false;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        if (e.repeat) return;
        e.preventDefault();
        handleJumpPress(e);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        handleJumpRelease();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [handleJumpPress, handleJumpRelease]);

  const startGame = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    initAudio();
    setShowOverlay('none');

    const s = state.current;
    s.isPlaying = true;
    s.score = 0;
    s.lastScoreMilestone = 0;
    s.dinoY = 0;
    s.dinoVy = 0;
    s.obstacles = [];
    s.nextObstacleDist = 0;
    s.speed = BASE_SPEED;

    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    reqRef.current = requestAnimationFrame(() => updateRef.current());
  };

  useEffect(() => {
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden h-full min-h-[300px]">
      <div className="w-full flex justify-between items-center mb-4">
        <h3 className="text-white text-sm font-semibold flex items-center gap-2">
          <Gamepad2 className="w-4 h-4 text-[#009474]" />
          Mini Runner
        </h3>
        <div className="text-[#fff] text-[10px] font-bold tracking-widest bg-[#111] px-2 py-1 rounded-md flex items-center">
          HI: {highScore.toString().padStart(5, '0')}
          <span className="text-[#555] mx-2">|</span>
          SPD <span ref={speedRef} className="text-[#fff] ml-1">4.5x</span>
          <span ref={scoreRef} className="text-white ml-3">00000</span>
        </div>
      </div>

      {/* Game Area */}
      <div
        onPointerDown={handleJumpPress}
        onPointerUp={handleJumpRelease}
        onPointerCancel={handleJumpRelease}
        className="relative w-full border-b-[3px] border-[#333] overflow-hidden cursor-pointer flex-1 bg-[#050505] rounded-t-xl group touch-none"
      >
        {/* Overlays */}
        {showOverlay === 'start' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 z-20 transition-all group-hover:bg-black/60">
            <button
              onClick={startGame}
              className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform mb-3 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <Play className="w-5 h-5 fill-current ml-1" />
            </button>
            <span className="text-[10px] text-white/80 font-bold uppercase tracking-widest bg-black/50 px-3 py-1 rounded-full">Play Game</span>
          </div>
        )}

        {showOverlay === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
            <div className="text-white font-black tracking-widest mb-4 text-xl">GAME OVER</div>
            <button
              onClick={startGame}
              className="w-12 h-12 bg-[#fff] border-[2px] border-[#000] hover:bg-white hover:text-black hover:border-white text-black rounded-full flex items-center justify-center transition-all cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Player / Dino */}
        <div
          ref={dinoRef}
          className="absolute bottom-0 left-6 w-8 h-8 z-10"
        >
          <div className="w-full h-full bg-[#009474] rounded-sm relative shadow-[0_0_15px_rgba(0,148,116,0.5)]">
            <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-black rounded-full"></div>
            <div className="absolute top-4 right-[-4px] w-3 h-1 bg-[#009474]"></div>
          </div>
        </div>

        {/* Obstacles Container */}
        <div ref={obstaclesRef} className="absolute inset-0 z-10 pointer-events-none"></div>

      </div>

      <p className="text-[#666] text-[10px] mt-4 font-bold uppercase tracking-wider text-center">
        Hold Space/Tap for Higher Jump
      </p>
    </div>
  );
}
