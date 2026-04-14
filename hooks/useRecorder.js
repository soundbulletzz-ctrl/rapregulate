'use client';
import { useRef, useState, useCallback } from 'react';

/**
 * MediaRecorder hook for audio and video recording.
 * Returns controls and state for the recording session.
 */
export function useRecorder() {
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(null);
  const [hasPermission, setHasPermission] = useState(null); // null=unknown, true, false

  // ── Timer ─────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now() - duration * 1000;
    timerRef.current = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 500);
  }, [duration]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // ── Permission check ──────────────────────────────────────────────
  const requestPermission = useCallback(async (withVideo = false) => {
    try {
      const constraints = withVideo
        ? { audio: true, video: { facingMode: 'user', width: 640, height: 480 } }
        : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setHasPermission(true);
      setError(null);
      return stream;
    } catch (err) {
      setHasPermission(false);
      if (err.name === 'NotAllowedError') {
        setError('Microphone permission denied. Please allow access in your browser settings.');
      } else if (err.name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else {
        setError(`Could not access media device: ${err.message}`);
      }
      return null;
    }
  }, []);

  // ── Start recording ───────────────────────────────────────────────
  const startRecording = useCallback(async (withVideo = false) => {
    setError(null);
    setDuration(0);
    chunksRef.current = [];

    // Get stream
    let stream = streamRef.current;
    if (!stream || stream.getTracks().some(t => t.readyState === 'ended')) {
      stream = await requestPermission(withVideo);
    }
    if (!stream) return false;

    // Create MediaRecorder
    const mimeType = withVideo
      ? (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm')
      : (MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm');

    try {
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.start(100); // collect data every 100ms
      setIsRecording(true);
      setIsPaused(false);
      startTimer();
      return true;
    } catch (err) {
      setError(`Recording failed: ${err.message}`);
      return false;
    }
  }, [requestPermission, startTimer]);

  // ── Pause / Resume ────────────────────────────────────────────────
  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      stopTimer();
      setIsPaused(true);
    }
  }, [isRecording, isPaused, stopTimer]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      startTimer();
      setIsPaused(false);
    }
  }, [isRecording, isPaused, startTimer]);

  // ── Stop and get blob ─────────────────────────────────────────────
  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        resolve(null);
        return;
      }

      stopTimer();

      recorder.onstop = () => {
        const mimeType = recorder.mimeType;
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const isVideo = mimeType.startsWith('video');

        const result = {
          id: `rec_${Date.now()}`,
          name: `Flow ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          blob,
          url,
          type: isVideo ? 'video' : 'audio',
          mimeType,
          duration,
          timestamp: new Date().toISOString(),
        };

        setIsRecording(false);
        setIsPaused(false);
        resolve(result);
      };

      recorder.stop();

      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    });
  }, [duration, stopTimer]);

  // ── Discard ───────────────────────────────────────────────────────
  const cancelRecording = useCallback(() => {
    stopTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    chunksRef.current = [];
    setIsRecording(false);
    setIsPaused(false);
    setDuration(0);
  }, [stopTimer]);

  // ── Format duration helper ────────────────────────────────────────
  const formatDuration = useCallback((secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }, []);

  return {
    isRecording,
    isPaused,
    duration,
    formattedDuration: formatDuration(duration),
    error,
    hasPermission,
    requestPermission,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
    formatDuration,
  };
}

export default useRecorder;
