'use client';
import { useRef, useState, useCallback, useEffect } from 'react';

/**
 * Web Audio API Beat Engine
 * Synthesizes drum sounds and schedules them ahead of time
 * for rock-solid timing.
 */
export function useBeatEngine() {
  const audioCtxRef = useRef(null);
  const schedulerRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const currentStepRef = useRef(0);
  const patternRef = useRef(null);
  const bpmRef = useRef(85);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);

  // ── Drum synthesis helpers ──────────────────────────────────────────

  function getCtx() {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtxRef.current;
  }

  function masterGain(ctx) {
    const g = ctx.createGain();
    g.gain.value = 0.7;
    g.connect(ctx.destination);
    return g;
  }

  function playKick(ctx, time, velocity = 1) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const mg = masterGain(ctx);

    osc.connect(gain);
    gain.connect(mg);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.55);

    gain.gain.setValueAtTime(velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.55);

    osc.start(time);
    osc.stop(time + 0.56);
  }

  function playSnare(ctx, time, velocity = 1) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3000;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    const mg = masterGain(ctx);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(mg);

    gain.gain.setValueAtTime(velocity * 0.8, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    // Body oscillator
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.connect(bodyGain);
    bodyGain.connect(mg);
    bodyOsc.frequency.value = 200;
    bodyGain.gain.setValueAtTime(velocity * 0.3, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    bodyOsc.start(time);
    bodyOsc.stop(time + 0.05);

    noise.start(time);
    noise.stop(time + 0.19);
  }

  function playHiHat(ctx, time, open = false, velocity = 1) {
    const duration = open ? 0.35 : 0.04;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = open ? 8000 : 10000;

    const gain = ctx.createGain();
    const mg = masterGain(ctx);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(mg);

    gain.gain.setValueAtTime(velocity * 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    noise.start(time);
    noise.stop(time + duration + 0.01);
  }

  function playClap(ctx, time, velocity = 1) {
    for (let i = 0; i < 3; i++) {
      const offset = i * 0.008;
      const bufferSize = Math.floor(ctx.sampleRate * 0.12);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.3));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      filter.Q.value = 0.8;

      const gain = ctx.createGain();
      const mg = masterGain(ctx);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(mg);

      gain.gain.setValueAtTime(velocity * 0.5, time + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, time + offset + 0.12);
      noise.start(time + offset);
      noise.stop(time + offset + 0.13);
    }
  }

  // ── Scheduler ──────────────────────────────────────────────────────

  const scheduleNote = useCallback((step, time) => {
    const pattern = patternRef.current;
    if (!pattern) return;
    const ctx = getCtx();

    const velScale = (v) => v === 0 ? 0 : v === 1 ? 0.3 : v === 2 ? 0.65 : 1.0;

    const kv = pattern.K[step]; if (kv > 0) playKick(ctx, time, velScale(kv));
    const sv = pattern.S[step]; if (sv > 0) playSnare(ctx, time, velScale(sv));
    const hv = pattern.H[step]; if (hv > 0) playHiHat(ctx, time, false, velScale(hv));
    const ov = pattern.O[step]; if (ov > 0) playHiHat(ctx, time, true, velScale(ov));
    const cv = pattern.C[step]; if (cv > 0) playClap(ctx, time, velScale(cv));
  }, []);

  const runScheduler = useCallback(() => {
    const ctx = getCtx();
    const lookahead = 0.1; // seconds
    const scheduleAhead = 0.08;

    while (nextNoteTimeRef.current < ctx.currentTime + scheduleAhead) {
      const step = currentStepRef.current % 16;
      scheduleNote(step, nextNoteTimeRef.current);

      setCurrentStep(step);

      const secondsPerStep = (60 / bpmRef.current) / 4; // 16th notes
      nextNoteTimeRef.current += secondsPerStep;
      currentStepRef.current += 1;
    }

    schedulerRef.current = setTimeout(runScheduler, lookahead * 1000);
  }, [scheduleNote]);

  // ── Public API ─────────────────────────────────────────────────────

  const start = useCallback((beat) => {
    const ctx = getCtx();
    if (ctx.state === 'suspended') ctx.resume();

    patternRef.current = beat.pattern;
    bpmRef.current = beat.bpm;
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    currentStepRef.current = 0;

    setIsPlaying(true);
    runScheduler();
  }, [runScheduler]);

  const stop = useCallback(() => {
    if (schedulerRef.current) {
      clearTimeout(schedulerRef.current);
      schedulerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentStep(-1);
  }, []);

  const toggle = useCallback((beat) => {
    if (isPlaying) stop();
    else start(beat);
  }, [isPlaying, start, stop]);

  const changeBeat = useCallback((beat) => {
    patternRef.current = beat.pattern;
    bpmRef.current = beat.bpm;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, [stop]);

  return { isPlaying, currentStep, start, stop, toggle, changeBeat };
}

export default useBeatEngine;
