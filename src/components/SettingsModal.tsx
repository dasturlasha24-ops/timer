/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Settings, RotateCcw, Volume2, Sparkles, Clock, Target } from 'lucide-react';
import { TimerSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onSaveSettings: (newSettings: TimerSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  const [localSettings, setLocalSettings] = useState<TimerSettings>({ ...settings });

  if (!isOpen) return null;

  const handleChange = (key: keyof TimerSettings, value: any) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  const resetToDefault = () => {
    const defaults: TimerSettings = {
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
    setLocalSettings(defaults);
  };

  return (
    <div id="settings-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/85 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Dialog Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-zinc-950 border border-zinc-800/80 rounded-2xl w-full max-w-lg overflow-hidden relative z-10 shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings size={20} className="text-rose-400" />
            <h2 className="text-lg font-semibold tracking-tight text-white font-sans">
              Premium Sozlamalar
            </h2>
          </div>
          <button
            id="btn-close-settings"
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded-full hover:bg-zinc-900 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body - scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-zinc-300">
          
          {/* Section 1: Times */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Clock size={12} /> Taymer Davomiyligi (Daqiqa)
            </h3>
            
            <div className="grid grid-cols-3 gap-3">
              {/* Pomodoro */}
              <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/50">
                <label className="block text-xs text-zinc-400 mb-1">Fokus (Pomo)</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={localSettings.pomodoroTime}
                  onChange={(e) => handleChange('pomodoroTime', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-lg py-1.5 px-2 text-white font-mono text-center font-semibold"
                />
              </div>

              {/* Short Break */}
              <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/50">
                <label className="block text-xs text-zinc-400 mb-1">Qisqa Tanaffus</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={localSettings.shortBreakTime}
                  onChange={(e) => handleChange('shortBreakTime', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg py-1.5 px-2 text-white font-mono text-center font-semibold"
                />
              </div>

              {/* Long Break */}
              <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/50">
                <label className="block text-xs text-zinc-400 mb-1">Uzun Tanaffus</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={localSettings.longBreakTime}
                  onChange={(e) => handleChange('longBreakTime', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg py-1.5 px-2 text-white font-mono text-center font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Goals & Intervals */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Target size={12} /> Maqsadlar va Takrorlanishlar
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-400">Kunlik Fokus Maqsadi</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={localSettings.targetDailySessions}
                  onChange={(e) => handleChange('targetDailySessions', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 rounded-lg py-1.5 px-3 text-white font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-400">Uzun tanaffus oralig&apos;i</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={localSettings.longBreakInterval}
                  onChange={(e) => handleChange('longBreakInterval', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 rounded-lg py-1.5 px-3 text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Sounds & Toggles */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Sparkles size={12} /> Ovoz va Avtomatizatsiya
            </h3>

            <div className="space-y-3 bg-zinc-900/30 p-4 rounded-xl border border-zinc-850/50">
              
              {/* Sound Enabled */}
              <label className="flex items-center justify-between cursor-pointer py-1">
                <div className="space-y-0.5">
                  <span className="text-zinc-200 font-medium">Ovozli signallar</span>
                  <p className="text-xs text-zinc-500">Timer tugaganda chiroyli ohang chalish</p>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.soundEnabled}
                  onChange={(e) => handleChange('soundEnabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>

              {/* Ticking Sound */}
              <label className="flex items-center justify-between cursor-pointer py-1 border-t border-zinc-900 pt-3">
                <div className="space-y-0.5">
                  <span className="text-zinc-200 font-medium">Yengil chertish (Sekundomer)</span>
                  <p className="text-xs text-zinc-500">Timer davomida deyarli eshitilmas soat chertishi</p>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.tickingEnabled}
                  onChange={(e) => handleChange('tickingEnabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>

              {/* Auto Start Breaks */}
              <label className="flex items-center justify-between cursor-pointer py-1 border-t border-zinc-900 pt-3">
                <div className="space-y-0.5">
                  <span className="text-zinc-200 font-medium">Tanaffuslarni avto-boshlash</span>
                  <p className="text-xs text-zinc-500">Fokus tugashi bilan tanaffusni boshlash</p>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.autoStartBreaks}
                  onChange={(e) => handleChange('autoStartBreaks', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>

              {/* Auto Start Pomodoros */}
              <label className="flex items-center justify-between cursor-pointer py-1 border-t border-zinc-900 pt-3">
                <div className="space-y-0.5">
                  <span className="text-zinc-200 font-medium">Fokuslarni avto-boshlash</span>
                  <p className="text-xs text-zinc-500">Tanaffus tugashi bilan yangi fokusni boshlash</p>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.autoStartPomodoros}
                  onChange={(e) => handleChange('autoStartPomodoros', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-zinc-900 bg-zinc-900/20 flex items-center justify-between">
          <button
            id="btn-settings-reset"
            onClick={resetToDefault}
            className="text-zinc-400 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-zinc-900 transition-all text-xs"
          >
            <RotateCcw size={14} /> Standart sozlamalar
          </button>

          <div className="flex gap-2">
            <button
              id="btn-settings-cancel"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg transition-all"
            >
              Bekor Qilish
            </button>
            <button
              id="btn-settings-save"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-100 rounded-lg transition-all"
            >
              Saqlash
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
