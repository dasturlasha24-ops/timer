/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Clock, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Info,
  Calendar,
  Coffee,
  CheckCircle,
  HelpCircle,
  MousePointer,
  Bell
} from 'lucide-react';
import { TimerMode, TimerSettings, FocusSession, MotivationalQuote } from './types';
import { sound } from './utils/audio';
import { getRandomQuote } from './utils/quotes';
import { TimerDisplay } from './components/TimerDisplay';
import { SettingsModal } from './components/SettingsModal';

const DEFAULT_SETTINGS: TimerSettings = {
  pomodoroTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
  autoStartBreaks: true,
  autoStartPomodoros: false,
  longBreakInterval: 4,
  soundEnabled: true,
  tickingEnabled: false,
  targetDailySessions: 4,
};

export default function App() {
  // Settings State
  const [settings, setSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem('pomo_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Current Mode: 'pomodoro' | 'short-break' | 'long-break'
  const [mode, setMode] = useState<TimerMode>('pomodoro');

  // Time remaining in seconds
  const [timeLeft, setTimeLeft] = useState<number>(settings.pomodoroTime * 60);

  // Custom minutes and seconds input values
  const [customMinutes, setCustomMinutes] = useState<string>('25');
  const [customSeconds, setCustomSeconds] = useState<string>('00');
  const [customInputFocused, setCustomInputFocused] = useState<boolean>(false);
  const [showAutoDetectAlert, setShowAutoDetectAlert] = useState<boolean>(false);

  // Playback state
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // History State
  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem('pomo_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Quote State
  const [quote, setQuote] = useState<MotivationalQuote>(getRandomQuote);

  // Immersive Mode States: True if running and mouse has been idle for 3 seconds
  const [isImmersive, setIsImmersive] = useState<boolean>(false);
  const [isMouseActive, setIsMouseActive] = useState<boolean>(true);

  // Timer Ref for countdown interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Ref for mouse idle timeout
  const mouseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync mute status with SoundManager
  useEffect(() => {
    sound.setMute(!settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Keep localStorage updated
  useEffect(() => {
    localStorage.setItem('pomo_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pomo_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Screen Wake Lock - Ekran o'chib qolishini oldini oluvchi funksiya
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    async function requestWakeLock() {
      if ('wakeLock' in navigator) {
        try {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
          console.log('Screen Wake Lock faollashtirildi.');
        } catch (err: any) {
          console.warn(`Screen Wake Lock xatosi: ${err.message}`);
        }
      }
    }

    function releaseWakeLock() {
      if (wakeLockRef.current) {
        wakeLockRef.current.release()
          .then(() => {
            wakeLockRef.current = null;
            console.log('Screen Wake Lock qo\'yib yuborildi.');
          })
          .catch((err: any) => {
            console.warn('Wake lock xatosi:', err);
          });
      }
    }

    if (isRunning) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isRunning) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      releaseWakeLock();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRunning]);

  // Sync customMinutes and customSeconds states with timeLeft (whenever not focused)
  useEffect(() => {
    if (!customInputFocused) {
      const mins = Math.floor(timeLeft / 60);
      const secs = timeLeft % 60;
      setCustomMinutes(String(mins));
      setCustomSeconds(String(secs).padStart(2, '0'));
    }
  }, [timeLeft, customInputFocused]);

  // Vaqtni oson ko'paytirish/kamaytirish yordamchisi (qulaylik)
  const adjustTimeLeft = (minutesChange: number) => {
    setTimeLeft((prev) => {
      const nextValue = prev + (minutesChange * 60);
      return Math.max(0, nextValue);
    });
    sound.playClick();
  };

  // Change Time Left when mode or mode configuration changes (and timer is not running)
  useEffect(() => {
    if (!isRunning) {
      if (mode === 'pomodoro') {
        setTimeLeft(settings.pomodoroTime * 60);
      } else if (mode === 'short-break') {
        setTimeLeft(settings.shortBreakTime * 60);
      } else if (mode === 'long-break') {
        setTimeLeft(settings.longBreakTime * 60);
      }
    }
  }, [mode, settings.pomodoroTime, settings.shortBreakTime, settings.longBreakTime]);

  // Custom Input Tracker - automatic detection of 25 minutes!
  // "25 minut kirganda avtomatik ochilsin"
  const handleMinutesInputChange = (val: string) => {
    setCustomMinutes(val);
    const parsedMins = parseInt(val) || 0;
    const parsedSecs = parseInt(customSeconds) || 0;
    setTimeLeft((parsedMins * 60) + parsedSecs);
    setIsRunning(false);

    // Auto-detect 25 minutes logic!
    if (parsedMins === 25 && parsedSecs === 0) {
      setMode('pomodoro');
      setShowAutoDetectAlert(true);
      sound.playClick();
      setTimeout(() => setShowAutoDetectAlert(false), 3500);
    }
  };

  const handleSecondsInputChange = (val: string) => {
    let parsedSecs = parseInt(val) || 0;
    if (parsedSecs > 59) parsedSecs = 59;
    if (parsedSecs < 0) parsedSecs = 0;

    setCustomSeconds(String(parsedSecs));
    const parsedMins = parseInt(customMinutes) || 0;
    setTimeLeft((parsedMins * 60) + parsedSecs);
    setIsRunning(false);
  };

  // Timer Countdown Loop
  useEffect(() => {
    if (isRunning) {
      sound.playStartFocus();
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          // Play ticking sound if enabled
          if (settings.tickingEnabled && prev > 1) {
            sound.playTick();
          }

          if (prev <= 1) {
            // Timer Finished!
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, settings.tickingEnabled]);

  // Immersive Mode Mouse Listening
  // "timer boshlanganda ekaranga to'lib tursin sichqoncha tegsa yana ochilsin"
  useEffect(() => {
    const resetMouseTimeout = () => {
      setIsMouseActive(true);
      setIsImmersive(false);

      if (mouseTimeoutRef.current) {
        clearTimeout(mouseTimeoutRef.current);
      }

      // Hide controls after 3 seconds of mouse inactivity only if timer is active/running
      if (isRunning) {
        mouseTimeoutRef.current = setTimeout(() => {
          setIsImmersive(true);
          setIsMouseActive(false);
        }, 3000);
      }
    };

    if (isRunning) {
      window.addEventListener('mousemove', resetMouseTimeout);
      window.addEventListener('mousedown', resetMouseTimeout);
      window.addEventListener('touchstart', resetMouseTimeout);
      window.addEventListener('keydown', resetMouseTimeout);
      resetMouseTimeout(); // Initial call to start the idle timer
    } else {
      setIsImmersive(false);
      setIsMouseActive(true);
      if (mouseTimeoutRef.current) {
        clearTimeout(mouseTimeoutRef.current);
      }
    }

    return () => {
      window.removeEventListener('mousemove', resetMouseTimeout);
      window.removeEventListener('mousedown', resetMouseTimeout);
      window.removeEventListener('touchstart', resetMouseTimeout);
      window.removeEventListener('keydown', resetMouseTimeout);
      if (mouseTimeoutRef.current) {
        clearTimeout(mouseTimeoutRef.current);
      }
    };
  }, [isRunning]);

  // Session completed overlay alerts
  const [sessionFinishedAlert, setSessionFinishedAlert] = useState<string | null>(null);

  // Handle Timer completion
  const handleTimerComplete = () => {
    setIsRunning(false);

    // Audio Alert - Play the premium loud alarm clock sound as requested
    sound.playAlarmBudilnik();

    // Trigger visual notification banner
    const alertMessage = mode === 'pomodoro' 
      ? 'Fokus seansi muvaffaqiyatli yakunlandi! Budilnik chalindi. Chiroyli tanaffus oling! ☕'
      : 'Tanaffus vaqti tugadi! Yangi kuch va gʻayrat bilan fokusga qaytish vaqti keldi! 🚀';
    
    setSessionFinishedAlert(alertMessage);
    setTimeout(() => {
      setSessionFinishedAlert(null);
    }, 8000);

    // Register Session
    const duration = getModeDuration(mode) * 60 - timeLeft;
    const newSession: FocusSession = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      duration: duration > 0 ? duration : getModeDuration(mode) * 60,
      mode,
      completed: true,
    };

    setSessions((prev) => [...prev, newSession]);

    // Handle Mode Auto-switching
    if (mode === 'pomodoro') {
      const completedPomosToday = sessions.filter(
        (s) => s.completed && s.mode === 'pomodoro' && isToday(s.timestamp)
      ).length + 1;

      // Check if it's time for a Long Break
      if (completedPomosToday % settings.longBreakInterval === 0) {
        setMode('long-break');
        setTimeLeft(settings.longBreakTime * 60);
        if (settings.autoStartBreaks) {
          setTimeout(() => setIsRunning(true), 2000);
        }
      } else {
        setMode('short-break');
        setTimeLeft(settings.shortBreakTime * 60);
        if (settings.autoStartBreaks) {
          setTimeout(() => setIsRunning(true), 2000);
        }
      }
    } else {
      // Break over -> back to Pomodoro
      setMode('pomodoro');
      setTimeLeft(settings.pomodoroTime * 60);
      if (settings.autoStartPomodoros) {
        setTimeout(() => setIsRunning(true), 2000);
      }
    }

    // Refresh motivation quote
    setQuote(getRandomQuote());
  };

  const getModeDuration = (m: TimerMode): number => {
    switch (m) {
      case 'short-break': return settings.shortBreakTime;
      case 'long-break': return settings.longBreakTime;
      case 'pomodoro':
      default: return settings.pomodoroTime;
    }
  };

  const isToday = (timestamp: number) => {
    const sessionDate = new Date(timestamp);
    const today = new Date();
    return (
      sessionDate.getDate() === today.getDate() &&
      sessionDate.getMonth() === today.getMonth() &&
      sessionDate.getFullYear() === today.getFullYear()
    );
  };

  // Toggle Play / Pause
  const togglePlay = () => {
    sound.playClick();
    setIsRunning(!isRunning);
  };

  // Reset Timer
  const resetTimer = () => {
    sound.playClick();
    setIsRunning(false);
    const duration = getModeDuration(mode);
    setTimeLeft(duration * 60);
    setCustomMinutes(String(duration));
  };

  // Quick mode switcher
  const handleModeChange = (newMode: TimerMode) => {
    sound.playClick();
    setIsRunning(false);
    setMode(newMode);
    const duration = getModeDuration(newMode);
    setTimeLeft(duration * 60);
    setCustomMinutes(String(duration));
  };

  // Save Settings from modal
  const handleSaveSettings = (newSettings: TimerSettings) => {
    setSettings(newSettings);
    // If not running, adjust timeLeft to match new values
    if (!isRunning) {
      if (mode === 'pomodoro') setTimeLeft(newSettings.pomodoroTime * 60);
      else if (mode === 'short-break') setTimeLeft(newSettings.shortBreakTime * 60);
      else if (mode === 'long-break') setTimeLeft(newSettings.longBreakTime * 60);
    }
  };

  // Progress ratio (remaining time / total mode time)
  const totalModeSeconds = getModeDuration(mode) * 60;
  const progressRatio = timeLeft / (totalModeSeconds || 1);

  const displayMinutes = Math.floor(timeLeft / 60);
  const displaySeconds = timeLeft % 60;

  // Clear focus history
  const handleClearHistory = () => {
    sound.playClick();
    if (confirm("Fokuslar tarixini butunlay o'chirmoqchimisiz?")) {
      setSessions([]);
    }
  };

  // Rotate motivation quote
  const rotateQuote = () => {
    sound.playClick();
    setQuote(getRandomQuote());
  };

  return (
    <div 
      id="root-container" 
      className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col justify-between transition-colors duration-1000 overflow-x-hidden relative"
    >
      {/* Atmospheric Background Glow */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[650px] h-[350px] sm:h-[650px] bg-[#FF4D00] rounded-full blur-[100px] sm:blur-[180px]"></div>
        <div className="absolute top-0 right-0 w-[250px] sm:w-[450px] h-[250px] sm:h-[450px] bg-[#1c1c1c] rounded-full blur-[80px] sm:blur-[130px]"></div>
      </div>

      {/* Vertical Branding / Meta Labels from Immersive UI */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center space-y-4 opacity-20 hidden xl:flex select-none pointer-events-none z-10">
        <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-white to-transparent"></div>
        <span className="rotate-180 [writing-mode:vertical-lr] text-[8px] uppercase tracking-[0.5em] font-mono text-white">Zenith Timer v2.5</span>
        <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-white to-transparent"></div>
      </div>

      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center space-y-4 opacity-20 hidden xl:flex select-none pointer-events-none z-10">
        <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-white to-transparent"></div>
        <span className="[writing-mode:vertical-lr] text-[8px] uppercase tracking-[0.5em] font-mono text-white">Premium Edition</span>
        <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-white to-transparent"></div>
      </div>

      {/* Corner Detail Elements */}
      <div className="absolute bottom-8 right-12 text-[9px] text-zinc-700 font-mono tracking-tighter hidden md:block select-none pointer-events-none z-10">
        LAT 41.2995° N / LONG 69.2401° E
      </div>

      {/* Decorative ambient glowing lines at the top/bottom */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-800/40 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-800/40 to-transparent pointer-events-none" />

      {/* HEADER SECTION (Fades out in immersive mode) */}
      <AnimatePresence>
        {!isImmersive && (
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-zinc-900/50 backdrop-blur-md relative z-40"
          >
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-500 shadow-inner flex items-center justify-center">
                <Clock size={18} className="animate-pulse" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-white font-sans flex items-center gap-1.5">
                  Pomo Timer <span className="text-[10px] bg-rose-500/10 text-rose-400 py-0.5 px-2 rounded-full border border-rose-500/10">Premium</span>
                </h1>
                <p className="text-[10px] text-zinc-500 font-mono">XAYOLNI JAMLASH TIZIMI</p>
              </div>
            </div>

            {/* Quick Stats Summary / Indicators */}
            <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-1 bg-zinc-900/60 py-1.5 px-3 rounded-full border border-zinc-850">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                <span>Bugun: {sessions.filter(s => s.completed && s.mode === 'pomodoro' && isToday(s.timestamp)).length} fokus</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                id="header-sound-toggle"
                onClick={() => setSettings(p => ({ ...p, soundEnabled: !p.soundEnabled }))}
                className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all flex items-center justify-center"
                title={settings.soundEnabled ? "Ovozni o'chirish" : "Ovozni yoqish"}
              >
                {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="text-rose-500" />}
              </button>

              <button
                id="header-settings-toggle"
                onClick={() => { sound.playClick(); setIsSettingsOpen(true); }}
                className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-1.5 text-xs font-medium"
                title="Sozlamalar"
              >
                <Settings size={16} />
                <span className="hidden md:inline">Sozlamalar</span>
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* CORE CONTAINER */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 flex flex-col items-center justify-center relative z-10">
        
        {/* Beautiful Premium Session Complete Notification Banner */}
        <AnimatePresence>
          {sessionFinishedAlert && (
            <motion.div
              initial={{ opacity: 0, y: -50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-xl bg-black/95 border border-[#FF4D00]/40 rounded-2xl p-4 sm:p-5 shadow-[0_0_50px_rgba(255,77,0,0.3)] backdrop-blur-xl flex items-start gap-4"
            >
              <div className="p-3 bg-[#FF4D00]/10 rounded-xl border border-[#FF4D00]/20 text-[#FF4D00] shrink-0 animate-bounce">
                <Bell size={20} className="animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold tracking-wide text-white font-sans uppercase">
                  DIQQAT, VAQT YAKUNLANDI!
                </h4>
                <p className="text-xs text-zinc-300 mt-1 font-sans leading-relaxed">
                  {sessionFinishedAlert}
                </p>
                <div className="mt-2 text-[9px] text-zinc-500 font-mono tracking-widest uppercase">
                  🔔 Budilnik ovozi chalindi
                </div>
              </div>
              <button 
                onClick={() => setSessionFinishedAlert(null)}
                className="text-zinc-500 hover:text-white transition-colors p-1"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Immersive Warning Banner (Only when transitioning to full screen / immersive) */}
        <AnimatePresence>
          {isImmersive && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 0.6, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-10 flex items-center gap-2 text-xs font-mono text-zinc-500 tracking-wider bg-zinc-900/20 border border-zinc-800/10 py-1.5 px-4 rounded-full select-none"
            >
              <MousePointer size={11} className="animate-bounce" />
              <span>Sichqonchani qimirlatsangiz, boshqaruv ochiladi</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full max-w-xl flex flex-col items-center justify-center gap-8">
          
          {/* Quick Auto Detect Alert banner */}
          <AnimatePresence>
            {showAutoDetectAlert && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full bg-gradient-to-r from-rose-950/40 via-zinc-900/80 to-rose-950/40 border border-rose-900/30 text-rose-300 py-3 px-4 rounded-xl text-xs text-center flex items-center justify-center gap-2 shadow-lg"
              >
                <Sparkles size={14} className="text-rose-400 animate-spin" />
                <span><strong>25 daqiqa kiritildi!</strong> Fokus rejimi (Pomodoro) avtomatik faollashtirildi.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MODE SELECTOR & CUSTOM TIMER (Fades out in immersive mode) */}
          <AnimatePresence>
            {!isImmersive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full space-y-4 flex flex-col items-center justify-center"
              >
                {/* 3-way Capsule Switcher */}
                <div className="p-1 bg-zinc-900/60 border border-zinc-850 rounded-full flex gap-1 relative max-w-md w-full">
                  <button
                    id="mode-pomo"
                    onClick={() => handleModeChange('pomodoro')}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
                      mode === 'pomodoro'
                        ? 'bg-rose-500 text-zinc-950 shadow-md font-bold'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/30'
                    }`}
                  >
                    <span>Fokus (25d)</span>
                  </button>

                  <button
                    id="mode-short"
                    onClick={() => handleModeChange('short-break')}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
                      mode === 'short-break'
                        ? 'bg-emerald-500 text-zinc-950 shadow-md font-bold'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/30'
                    }`}
                  >
                    <Coffee size={12} />
                    <span>Qisqa tanaffus</span>
                  </button>

                  <button
                    id="mode-long"
                    onClick={() => handleModeChange('long-break')}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 ${
                      mode === 'long-break'
                        ? 'bg-blue-500 text-zinc-950 shadow-md font-bold'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/30'
                    }`}
                  >
                    <Sparkles size={12} />
                    <span>Uzun tanaffus</span>
                  </button>
                </div>

                {/* Custom Minutes and Seconds Input field & Convenience Quick Adjustments */}
                <div className="flex flex-col items-center gap-3.5 w-full max-w-sm">
                  <div className="flex items-center justify-center gap-4 bg-zinc-900/20 border border-zinc-850/50 py-3 px-6 rounded-2xl w-full shadow-inner">
                    {/* Minutes Column */}
                    <div className="flex flex-col items-center flex-1">
                      <input
                        type="number"
                        min="0"
                        max="180"
                        value={customMinutes}
                        onChange={(e) => handleMinutesInputChange(e.target.value)}
                        onFocus={() => setCustomInputFocused(true)}
                        onBlur={() => setCustomInputFocused(false)}
                        className="w-full bg-transparent text-white font-mono font-extrabold text-center text-2xl focus:text-[#FF4D00] focus:outline-none transition-colors border-b border-dashed border-zinc-800 pb-0.5"
                        placeholder="25"
                      />
                      <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider mt-1.5">Minut</span>
                    </div>

                    <span className="text-xl font-mono text-zinc-600 animate-pulse pb-4">:</span>

                    {/* Seconds Column */}
                    <div className="flex flex-col items-center flex-1">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        value={customSeconds}
                        onChange={(e) => handleSecondsInputChange(e.target.value)}
                        onFocus={() => setCustomInputFocused(true)}
                        onBlur={() => setCustomInputFocused(false)}
                        className="w-full bg-transparent text-white font-mono font-extrabold text-center text-2xl focus:text-[#FF4D00] focus:outline-none transition-colors border-b border-dashed border-zinc-800 pb-0.5"
                        placeholder="00"
                      />
                      <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider mt-1.5">Sekund</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* DYNAMIC IMMERSIVE TIMER CONTAINER */}
          <div 
            className={`transition-all duration-1000 ease-in-out flex flex-col items-center justify-center ${
              isImmersive 
                ? 'scale-125 sm:scale-135 py-12' 
                : 'scale-100'
            }`}
          >
            {/* Actual Ring and Ticking display */}
            <TimerDisplay
              minutes={displayMinutes}
              seconds={displaySeconds}
              progress={progressRatio}
              mode={mode}
              isRunning={isRunning}
              isImmersive={isImmersive}
              soundEnabled={settings.soundEnabled}
              onTogglePlay={togglePlay}
              onReset={resetTimer}
              onToggleSound={() => setSettings(p => ({ ...p, soundEnabled: !p.soundEnabled }))}
            />
          </div>

          {/* MOTIVATIONAL QUOTES (Fades out in immersive mode) */}
          <AnimatePresence>
            {!isImmersive && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="w-full max-w-md bg-zinc-900/15 border border-zinc-900 rounded-2xl p-4 text-center space-y-2 relative group hover:border-zinc-850 transition-all shadow-inner"
              >
                <p className="text-xs italic text-zinc-300 font-sans leading-relaxed">
                  &ldquo;{quote.textUz}&rdquo;
                </p>
                <p className="text-[10px] text-zinc-500 font-mono">
                  &mdash; {quote.author}
                </p>

                {/* Next quote button */}
                <button
                  id="btn-rotate-quote"
                  onClick={rotateQuote}
                  className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-500 hover:text-zinc-300 opacity-0 group-hover:opacity-100 transition-all"
                  title="Yangi iqtibos"
                >
                  <RefreshCw size={11} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

        </div>



      </main>

      {/* FOOTER SECTION (Fades out in immersive mode) */}
      <AnimatePresence>
        {!isImmersive && (
          <motion.footer
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full text-center py-6 text-[10px] text-zinc-600 font-mono border-t border-zinc-900/30"
          >
            <p>Pomo Timer &copy; 2026. Yuqori sifatli fokusli mehnat uchun maxsus ishlab chiqilgan.</p>
            <p className="mt-1 text-zinc-700">Dizayn & Texnologiya barcha qulayliklarni qo&apos;llab-quvvatlaydi.</p>
          </motion.footer>
        )}
      </AnimatePresence>

      {/* SETTINGS DIALOG MODAL */}
      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
