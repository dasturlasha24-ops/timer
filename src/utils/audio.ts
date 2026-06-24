/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Premium Synthesized Audio for Pomo Timer using Web Audio API
// This avoids external asset loading issues and ensures reliable, beautiful sounds.

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // AudioContext will be initialized on user interaction
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(muted: boolean) {
    this.isMuted = muted;
  }

  getMuted() {
    return this.isMuted;
  }

  // Play a beautiful, deep Zen Bell / Gong sound (for Pomodoro session complete)
  playZenBell() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // Master Gain
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(0.6, now + 0.05);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0); // Long decay
      masterGain.connect(this.ctx.destination);

      // We combine multiple sine waves at harmonic frequencies to create a rich bell/gong timbre
      const frequencies = [150, 300, 440, 520, 660, 880, 1200];
      const gains = [1.0, 0.6, 0.4, 0.3, 0.2, 0.1, 0.05];

      frequencies.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        // Slightly detune for warm chorus effect
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() * 2 - 1), now);
        
        oscGain.gain.setValueAtTime(gains[index], now);
        // Higher frequencies decay faster
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + (4.0 / (index + 1)));

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 4.5);
      });
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  }

  // Play a loud mechanical/digital alarm sound like an elegant alarm clock (budilnik ovozi)
  playAlarmBudilnik() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // Beautiful marimba/chime sequence resembling iPhone's Uplift/Chimes, lasting exactly 5.0 seconds
      const playChimeTone = (timeOffset: number, pitchMultiplier: number = 1.0) => {
        if (!this.ctx) return;
        const t = now + timeOffset;
        
        // Warm pentatonic harmonized notes
        const f1 = 523.25 * pitchMultiplier; // C5
        const f2 = 659.25 * pitchMultiplier; // E5
        const f3 = 783.99 * pitchMultiplier; // G5

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(f1, t);
        osc1.frequency.exponentialRampToValueAtTime(f1 * 0.99, t + 0.35);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(f2, t);
        osc2.frequency.exponentialRampToValueAtTime(f2 * 0.995, t + 0.35);

        // Elegant pluck envelope matching premium chimes
        gainNode.gain.setValueAtTime(0, t);
        gainNode.gain.linearRampToValueAtTime(0.5, t + 0.015);
        gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.5);
        osc2.stop(t + 0.5);
      };

      // Create a pleasant, rhythmic pattern of notes spanning exactly 5 seconds.
      // 0.6 second intervals: approx 8-9 rings over 5 seconds.
      const intervals = [0.0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2, 4.8];
      
      intervals.forEach((offset, idx) => {
        let multiplier = 1.0;
        if (idx % 3 === 1) multiplier = 1.2; 
        if (idx % 3 === 2) multiplier = 1.5; 
        
        playChimeTone(offset, multiplier);
        
        // Secondary harmonic echo note slightly delayed for high-end acoustic richness
        setTimeout(() => {
          if (!this.isMuted) {
            playChimeTone(offset + 0.08, multiplier * 1.2);
          }
        }, (offset + 0.08) * 1000);
      });

    } catch (e) {
      console.warn("Audio Context error during alarm:", e);
    }
  }

  // Play a soft, happy digital chime (for short/long breaks complete)
  playBreakChime() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;

      // Arpeggio of notes
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      
      notes.forEach((freq, index) => {
        if (!this.ctx) return;
        const noteTime = now + (index * 0.12);
        
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteTime);

        gainNode.gain.setValueAtTime(0, noteTime);
        gainNode.gain.linearRampToValueAtTime(0.25, noteTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.6);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start(noteTime);
        osc.stop(noteTime + 0.7);
      });
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  }

  // Play a warm, woody click sound when buttons are clicked
  playClick() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  }

  // Play an extremely pleasant, soft mechanical Swiss timepiece/escapement tick
  playTick() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // Swiss Watch Tick: A beautiful double-impulse (pallet fork lever click-clack)
      // First high frequency acoustic tick
      const osc1 = this.ctx.createOscillator();
      const gainNode1 = this.ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(2400, now); 
      osc1.frequency.exponentialRampToValueAtTime(1000, now + 0.007);
      
      gainNode1.gain.setValueAtTime(0.012, now);
      gainNode1.gain.exponentialRampToValueAtTime(0.0001, now + 0.007);
      
      osc1.connect(gainNode1);
      gainNode1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.01);

      // Second micro acoustic balance-wheel echo 0.012 seconds later
      const osc2 = this.ctx.createOscillator();
      const gainNode2 = this.ctx.createGain();
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1200, now + 0.01);
      
      gainNode2.gain.setValueAtTime(0, now + 0.01);
      gainNode2.gain.linearRampToValueAtTime(0.006, now + 0.011);
      gainNode2.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      
      osc2.connect(gainNode2);
      gainNode2.connect(this.ctx.destination);
      osc2.start(now + 0.01);
      osc2.stop(now + 0.02);

    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  }

  // Sound effect when starting focus
  playStartFocus() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  }
}

export const sound = new SoundManager();
