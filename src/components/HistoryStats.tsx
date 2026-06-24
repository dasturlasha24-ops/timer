/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Flame, Trash2, Zap, Clock, Calendar } from 'lucide-react';
import { FocusSession, TimerSettings } from '../types';

interface HistoryStatsProps {
  sessions: FocusSession[];
  settings: TimerSettings;
  onClearHistory: () => void;
}

export const HistoryStats: React.FC<HistoryStatsProps> = ({
  sessions,
  settings,
  onClearHistory,
}) => {
  // Filter for today's sessions (completed in the last 24 hours)
  const isToday = (timestamp: number) => {
    const sessionDate = new Date(timestamp);
    const today = new Date();
    return (
      sessionDate.getDate() === today.getDate() &&
      sessionDate.getMonth() === today.getMonth() &&
      sessionDate.getFullYear() === today.getFullYear()
    );
  };

  const todaySessions = sessions.filter((s) => s.completed && isToday(s.timestamp));
  const totalCompleted = sessions.filter((s) => s.completed).length;

  // Calculate total focus minutes today
  const todayMinutes = Math.round(
    todaySessions.reduce((acc, s) => acc + s.duration, 0) / 60
  );

  // Calculate streak (consecutive active days of completed sessions)
  const calculateStreak = () => {
    if (sessions.length === 0) return 0;
    
    const completedDates = sessions
      .filter((s) => s.completed)
      .map((s) => {
        const d = new Date(s.timestamp);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      });

    const uniqueDates = Array.from(new Set(completedDates)).sort().reverse();
    
    if (uniqueDates.length === 0) return 0;

    let streak = 0;
    let expectedDate = new Date(); // Start checking from today

    for (let i = 0; i < uniqueDates.length; i++) {
      const dateStr = `${expectedDate.getFullYear()}-${expectedDate.getMonth()}-${expectedDate.getDate()}`;
      
      if (uniqueDates.includes(dateStr)) {
        streak++;
        // Move to yesterday
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        // If it's the first element and it's not today, it might be yesterday (if they haven't completed a session today yet)
        if (i === 0) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
          if (uniqueDates.includes(yesterdayStr)) {
            expectedDate = yesterday;
            continue; // Retry with yesterday
          }
        }
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();

  // Progress percentage for target daily sessions
  const progressPercent = Math.min(
    100,
    Math.round((todaySessions.length / settings.targetDailySessions) * 100)
  );

  return (
    <div id="history-stats-section" className="w-full space-y-6">
      
      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Completed Sessions Today */}
        <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400 font-mono tracking-wider block">Bugun Bajarildi</span>
            <span className="text-3xl font-extrabold text-white font-mono leading-none">
              {todaySessions.length} <span className="text-xs text-zinc-500 font-sans">/ {settings.targetDailySessions}</span>
            </span>
            <div className="w-24 bg-zinc-800 h-1 rounded-full mt-1.5 overflow-hidden">
              <div 
                className="bg-rose-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-400">
            <CheckCircle2 size={22} />
          </div>
        </div>

        {/* Card 2: Today's Focus Minutes */}
        <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400 font-mono tracking-wider block font-sans">Bugun Fokuslandi</span>
            <span className="text-3xl font-extrabold text-white font-mono leading-none">
              {todayMinutes} <span className="text-xs text-zinc-500 font-sans">daq</span>
            </span>
            <span className="text-[10px] text-zinc-500 block">Siz diqqatingizni qaratdingiz</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
            <Clock size={22} />
          </div>
        </div>

        {/* Card 3: Streak */}
        <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400 font-mono tracking-wider block font-sans">Kunlik Seriya (Streak)</span>
            <span className="text-3xl font-extrabold text-white font-mono leading-none flex items-baseline gap-1">
              {streak} <span className="text-xs text-zinc-500 font-sans">kun</span>
            </span>
            <span className="text-[10px] text-zinc-500 block">Uzluksiz fokuslash kunlari</span>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
            <Flame size={22} className={streak > 0 ? "animate-bounce" : ""} />
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-rose-400" />
            <h3 className="text-sm font-semibold text-white tracking-tight">Fokus Tarixi</h3>
          </div>
          
          {sessions.length > 0 && (
            <button
              id="btn-clear-history"
              onClick={onClearHistory}
              className="text-xs text-zinc-500 hover:text-rose-400 flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-zinc-900 transition-all"
              title="Tarixni tozalash"
            >
              <Trash2 size={13} /> Tarixni tozalash
            </button>
          )}
        </div>

        {sessions.length === 0 ? (
          <div className="py-8 text-center text-zinc-500 text-xs">
            <Calendar size={28} className="mx-auto mb-2 opacity-30" />
            Hali hech qanday fokus seansi yakunlanmadi. Boshlash vaqti keldi!
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {sessions
              .slice()
              .reverse()
              .map((session) => (
                <div
                  key={session.id}
                  className="bg-zinc-950/50 border border-zinc-900 rounded-xl p-3 flex items-center justify-between text-xs hover:border-zinc-800 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span 
                      className={`w-2 h-2 rounded-full ${
                        session.mode === 'pomodoro' 
                          ? 'bg-rose-500' 
                          : session.mode === 'short-break' 
                          ? 'bg-emerald-500' 
                          : 'bg-blue-500'
                      }`}
                    />
                    <div>
                      <span className="font-semibold text-zinc-300">
                        {session.mode === 'pomodoro' 
                          ? 'Fokus seansi' 
                          : session.mode === 'short-break' 
                          ? 'Qisqa tanaffus' 
                          : 'Uzun tanaffus'}
                      </span>
                      <span className="text-zinc-500 font-mono ml-2">
                        {Math.round(session.duration / 60)} daqiqa
                      </span>
                    </div>
                  </div>

                  <span className="text-zinc-500 font-mono">
                    {new Date(session.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

    </div>
  );
};
