/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TimerMode = 'pomodoro' | 'short-break' | 'long-break';

export interface TimerSettings {
  pomodoroTime: number; // in minutes
  shortBreakTime: number; // in minutes
  longBreakTime: number; // in minutes
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  longBreakInterval: number; // how many pomodoros before a long break
  soundEnabled: boolean;
  tickingEnabled: boolean;
  targetDailySessions: number;
}

export interface FocusSession {
  id: string;
  timestamp: number; // unix timestamp in ms
  duration: number; // in seconds actually focused
  mode: TimerMode;
  completed: boolean;
}

export interface MotivationalQuote {
  id: string;
  textUz: string;
  textEn: string;
  author: string;
}
