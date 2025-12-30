"use client";

import { useCallback, useRef } from 'react';

type SoundEffect = 'hover' | 'click' | 'pop' | 'action' | 'death' | 'win' | 'thief' | 'laughter' | 'trumpet' | 'vote' | 'alert';

export const useSound = () => {
  const audioCtx = useRef<AudioContext | null>(null);

  const initAudio = () => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.current.state === 'suspended') {
      audioCtx.current.resume();
    }
  };

  const playSound = useCallback((type: SoundEffect) => {
    initAudio();
    const ctx = audioCtx.current!;
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    // Helper to create basic osc + gain chain
    const playTone = (freq: number, duration: number, vol: number = 0.1, oscType: OscillatorType = 'sine') => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = oscType;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(now + duration);
    };

    switch (type) {
      case 'hover':
        playTone(440, 0.1, 0.05);
        break;

      case 'click':
        playTone(880, 0.1, 0.05, 'square');
        break;

      case 'action':
        const oscA = ctx.createOscillator();
        const gA = ctx.createGain();
        oscA.type = 'triangle';
        oscA.frequency.setValueAtTime(220, now);
        oscA.frequency.exponentialRampToValueAtTime(440, now + 2);
        gA.gain.setValueAtTime(0, now);
        gA.gain.linearRampToValueAtTime(0.1, now + 0.5);
        gA.gain.linearRampToValueAtTime(0, now + 2);
        oscA.connect(gA);
        gA.connect(masterGain);
        oscA.start();
        oscA.stop(now + 2);
        break;

      case 'death':
        const oscD = ctx.createOscillator();
        const gD = ctx.createGain();
        oscD.type = 'sawtooth';
        oscD.frequency.setValueAtTime(150, now);
        oscD.frequency.exponentialRampToValueAtTime(40, now + 2);
        gD.gain.setValueAtTime(0.2, now);
        gD.gain.linearRampToValueAtTime(0, now + 2);
        oscD.connect(gD);
        gD.connect(masterGain);
        oscD.start();
        oscD.stop(now + 2);
        break;

      case 'laughter':
        for (let i = 0; i < 5; i++) {
            const start = now + (i * 0.2);
            const oscL = ctx.createOscillator();
            const gL = ctx.createGain();
            oscL.frequency.setValueAtTime(400 + (i * 50), start);
            oscL.frequency.exponentialRampToValueAtTime(200, start + 0.1);
            gL.gain.setValueAtTime(0, now);
            gL.gain.setValueAtTime(0.3, start);
            gL.gain.linearRampToValueAtTime(0, start + 0.15);
            oscL.connect(gL);
            gL.connect(masterGain);
            oscL.start(start);
            oscL.stop(start + 0.15);
        }
        break;

      case 'trumpet':
        const oscT = ctx.createOscillator();
        const gT = ctx.createGain();
        oscT.type = 'sawtooth';
        oscT.frequency.setValueAtTime(500, now);
        oscT.frequency.linearRampToValueAtTime(800, now + 0.1);
        oscT.frequency.exponentialRampToValueAtTime(300, now + 0.4);
        gT.gain.setValueAtTime(0.4, now);
        gT.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        oscT.connect(gT);
        gT.connect(masterGain);
        oscT.start();
        oscT.stop(now + 0.5);
        break;

      case 'vote':
        playTone(660, 0.2, 0.1, 'sine');
        break;

      case 'alert':
        playTone(1000, 0.5, 0.1, 'square');
        break;

      case 'thief':
        const oscTh = ctx.createOscillator();
        const gTh = ctx.createGain();
        oscTh.type = 'sine';
        oscTh.frequency.setValueAtTime(880, now);
        oscTh.frequency.linearRampToValueAtTime(220, now + 1.5);
        gTh.gain.setValueAtTime(0, now);
        gTh.gain.linearRampToValueAtTime(0.1, now + 0.1);
        gTh.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        oscTh.connect(gTh);
        gTh.connect(masterGain);
        oscTh.start();
        oscTh.stop(now + 1.5);
        break;

      case 'win':
        [261.63, 329.63, 392.00, 523.25].forEach((freq, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.frequency.setValueAtTime(freq, now + (i * 0.1));
            g.gain.setValueAtTime(0, now + (i * 0.1));
            g.gain.linearRampToValueAtTime(0.05, now + (i * 0.1) + 0.1);
            g.gain.exponentialRampToValueAtTime(0.001, now + 2);
            o.connect(g);
            g.connect(masterGain);
            o.start(now + (i * 0.1));
            o.stop(now + 2);
        });
        break;
    }
  }, []);

  return { playSound }; // Changed to return object for destructuring support
};
