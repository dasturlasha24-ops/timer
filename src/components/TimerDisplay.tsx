/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { TimerMode } from '../types';

interface TimerDisplayProps {
  minutes: number;
  seconds: number;
  progress: number; // 0 to 1 (remaining ratio)
  mode: TimerMode;
  isRunning: boolean;
  isImmersive: boolean;
  soundEnabled: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onToggleSound: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  minutes,
  seconds,
  progress,
  mode,
  isRunning,
  isImmersive,
  soundEnabled,
  onTogglePlay,
  onReset,
  onToggleSound,
}) => {
  // Format numbers to 2 digits
  const formatTime = (val: number) => String(val).padStart(2, '0');

  // SVG parameters
  const size = 320;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  // Gradient definitions according to the mode to match Immersive UI
  const getGradients = () => {
    switch (mode) {
      case 'short-break':
        return {
          from: '#10B981', // emerald
          to: '#34D399',
          glow: 'rgba(16, 185, 129, 0.2)',
          text: 'text-emerald-400',
          bgGlow: 'from-emerald-950/20 to-transparent',
          ringBorder: 'border-emerald-500/20',
        };
      case 'long-break':
        return {
          from: '#3B82F6', // sapphire
          to: '#60A5FA',
          glow: 'rgba(59, 130, 246, 0.2)',
          text: 'text-blue-400',
          bgGlow: 'from-blue-950/20 to-transparent',
          ringBorder: 'border-blue-500/20',
        };
      case 'pomodoro':
      default:
        return {
          from: '#FF4D00', // Signature Zenith Orange
          to: '#FF7300',
          glow: 'rgba(255, 77, 0, 0.2)',
          text: 'text-[#FF4D00]',
          bgGlow: 'from-[#FF4D00]/25 via-[#FF4D00]/5 to-transparent',
          ringBorder: 'border-[#FF4D00]/20',
        };
    }
  };

  const currentTheme = getGradients();
  
  // Calculate if last 10 seconds are remaining
  const totalRemaining = (minutes * 60) + seconds;
  const isLastTenSeconds = totalRemaining <= 10 && totalRemaining > 0;

  return (
    <div id="timer-display-container" className="flex flex-col items-center justify-center relative select-none w-full max-w-4xl mx-auto">
      
      {/* Immersive Giant Digital Display Mode when isImmersive is active */}
      <AnimatePresence mode="wait">
        {isImmersive ? (
          <motion.div
            key="immersive-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center min-h-[50vh] relative cursor-pointer"
            onClick={onTogglePlay}
          >
            {/* Ambient glow behind giant digits */}
            <div className="absolute inset-0 z-0 flex items-center justify-center">
              <div 
                className="w-[300px] sm:w-[450px] md:w-[600px] h-[300px] sm:h-[450px] md:h-[600px] rounded-full blur-[140px] opacity-15 transition-colors duration-1000"
                style={{ backgroundColor: isLastTenSeconds ? '#EF4444' : currentTheme.from }}
              />
            </div>

            {/* Giant Digits */}
            <div className="relative z-10 flex items-center justify-center font-sans tracking-tighter leading-none text-center">
              <div 
                className={`text-[120px] sm:text-[180px] md:text-[230px] lg:text-[260px] font-bold select-none tabular-nums flex items-baseline transition-all duration-350 ${
                  isLastTenSeconds 
                    ? 'text-red-500 drop-shadow-[0_0_35px_rgba(239,68,68,0.85)] animate-pulse' 
                    : 'text-white'
                }`}
              >
                <span>{formatTime(minutes)}</span>
                <span className={`opacity-25 mx-1 sm:mx-2 animate-pulse text-[100px] sm:text-[140px] md:text-[180px] lg:text-[200px] font-thin relative -top-3 sm:-top-5 ${isLastTenSeconds ? 'text-red-500' : ''}`}>:</span>
                <span>{formatTime(seconds)}</span>
              </div>
            </div>

            {/* Subtle Progress Ring overlay surrounding giant digits */}
            <div className="absolute inset-0 -m-12 sm:-m-20 border-[1px] border-white/5 rounded-full flex items-center justify-center pointer-events-none">
              <div className={`w-full h-full border-[1px] ${isLastTenSeconds ? 'border-red-500/40' : currentTheme.ringBorder} rounded-full scale-105 sm:scale-110 blur-[1px] transition-all duration-1000`} />
            </div>

            {/* Elegant Focus Phase Label */}
            <span className={`text-[11px] sm:text-[13px] uppercase tracking-[0.6em] mb-4 font-semibold animate-pulse z-10 mt-4 ${isLastTenSeconds ? 'text-red-500' : currentTheme.text}`}>
              {isLastTenSeconds ? 'SUNGGI SONIYALAR!' : mode === 'pomodoro' ? 'MUKAMMAL FOKUS' : mode === 'short-break' ? 'QISQA TANAFUS' : 'UZUN TANAFUS'}
            </span>
          </motion.div>
        ) : (
          /* Normal Interactive Mode (with beautiful SVG circular progress ring) */
          <motion.div
            key="standard-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center relative w-full"
          >
            {/* Outer ambient pulsing glow */}
            <div
              className={`absolute inset-0 -m-16 rounded-full blur-3xl transition-all duration-1000 ease-in-out opacity-25 bg-gradient-to-tr ${currentTheme.bgGlow}`}
              style={{
                transform: isRunning ? 'scale(1.1)' : 'scale(1.0)',
                animation: isRunning ? 'pulse 8s infinite ease-in-out' : 'none',
              }}
            />

            {/* Circle + Numbers Section */}
            <div 
              id="timer-interactive-circle"
              onClick={onTogglePlay}
              className="relative cursor-pointer group flex items-center justify-center focus:outline-none z-10"
              title={isRunning ? "Pauza uchun bosing" : "Boshlash uchun bosing"}
            >
              {/* SVG Circle Timer */}
              <svg
                width={size}
                height={size}
                className="transform -rotate-90 filter drop-shadow-[0_0_20px_rgba(0,0,0,0.6)]"
              >
                {/* Track Circle */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke="rgba(255, 255, 255, 0.02)"
                  strokeWidth={strokeWidth}
                />
                {/* Animated Progress Circle */}
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={isLastTenSeconds ? '#EF4444' : "url(#timerGradient)"}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1, ease: 'linear' }}
                  strokeLinecap="round"
                  style={{
                    filter: `drop-shadow(0 0 10px ${isLastTenSeconds ? '#EF4444' : currentTheme.from})`,
                  }}
                />

                {/* Gradients */}
                <defs>
                  <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={currentTheme.from} />
                    <stop offset="100%" stopColor={currentTheme.to} />
                  </linearGradient>
                </defs>
              </svg>

              {/* Floating Controls Overlay (Visible on Hover when NOT in absolute immersive blank mode) */}
              <div className="absolute inset-0 rounded-full flex flex-col items-center justify-center transition-all duration-300">
                
                {/* Mode label (Gently floating above) */}
                <span className={`text-[10px] tracking-[0.35em] font-mono uppercase mb-2 opacity-80 ${isLastTenSeconds ? 'text-red-500 animate-pulse' : currentTheme.text}`}>
                  {isLastTenSeconds ? 'SUNGGI SONIYALAR' : mode === 'pomodoro' ? 'DEEP FOCUS' : mode === 'short-break' ? 'COFFEE BREAK' : 'LONG RECOVERY'}
                </span>

                {/* Large Monospaced Numbers */}
                <div className="flex items-baseline justify-center font-sans font-bold tracking-tighter leading-none relative z-10 transition-colors duration-300">
                  <span className={`text-[68px] sm:text-[76px] tabular-nums ${isLastTenSeconds ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]' : 'text-white'}`}>{formatTime(minutes)}</span>
                  <span className={`text-[52px] sm:text-[60px] animate-pulse px-0.5 opacity-30 ${isLastTenSeconds ? 'text-red-500' : currentTheme.text}`}>:</span>
                  <span className={`text-[68px] sm:text-[76px] tabular-nums ${isLastTenSeconds ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]' : 'text-white'}`}>{formatTime(seconds)}</span>
                </div>

                {/* Mini Play/Pause Indicator Overlay */}
                <div className="mt-3 flex items-center justify-center h-6">
                  <span className="text-[9px] font-mono tracking-[0.2em] text-zinc-500 uppercase flex items-center gap-1.5 bg-zinc-900/40 px-3 py-1 rounded-full border border-zinc-800/40">
                    {isRunning ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" /> Pausa qilish
                      </>
                    ) : (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] inline-block" /> Boshlash
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Premium Immersive Theme Interactive Controls (visible when NOT immersive) */}
            <div className="flex items-center justify-center gap-6 mt-10 relative z-20">
              {/* Reset button (Transparent Outline) */}
              <button
                id="btn-timer-reset"
                onClick={onReset}
                className="w-12 h-12 flex items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:border-white/40 hover:text-white transition-all active:scale-95 bg-transparent"
                title="Qayta tiklash"
              >
                <RotateCcw size={18} />
              </button>

              {/* Main Play/Pause Button (Solid white background with black icon matching Immersive Theme footer) */}
              <button
                id="btn-timer-play-pause"
                onClick={onTogglePlay}
                className="w-20 h-20 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                title={isRunning ? "Pauza" : "Boshlash"}
              >
                {isRunning ? (
                  <Pause size={24} className="fill-current" />
                ) : (
                  <Play size={24} className="fill-current ml-1" />
                )}
              </button>

              {/* Mute/Unmute button (Transparent Outline) */}
              <button
                id="btn-timer-mute"
                onClick={onToggleSound}
                className="w-12 h-12 flex items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:border-white/40 hover:text-white transition-all active:scale-95 bg-transparent"
                title={soundEnabled ? "Ovozni o'chirish" : "Ovozni yoqish"}
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} className="text-rose-500" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
