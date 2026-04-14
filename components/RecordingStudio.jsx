'use client';
import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useRecorder } from '@/hooks/useRecorder';

export default function RecordingStudio() {
  const { state, dispatch } = useApp();
  const recorder = useRecorder();

  const [mode, setMode] = useState('audio'); // 'audio' | 'video'
  const [savedThisSession, setSavedThisSession] = useState([]);
  const [previewRecording, setPreviewRecording] = useState(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const videoPreviewRef = useRef(null);
  const audioPlaybackRef = useRef(null);

  // Stop recording on unmount
  useEffect(() => {
    return () => {
      if (recorder.isRecording) recorder.cancelRecording();
    };
  }, []);

  async function handleStart() {
    const ok = await recorder.startRecording(mode === 'video');
    if (!ok) return;

    // Show video preview stream
    if (mode === 'video' && videoPreviewRef.current) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        videoPreviewRef.current.srcObject = stream;
      } catch {}
    }
  }

  async function handleStop() {
    const result = await recorder.stopRecording();
    if (result) {
      setSavedThisSession((prev) => [result, ...prev]);
      setPreviewRecording(result);
    }
  }

  function handleSaveToLibrary(rec) {
    dispatch({ type: 'ADD_RECORDING', payload: rec });
    setPreviewRecording(null);
  }

  function handleDiscard() {
    if (previewRecording?.url) URL.revokeObjectURL(previewRecording.url);
    setPreviewRecording(null);
  }

  function handleContinue() {
    dispatch({ type: 'GO_TO_STEP', payload: 4 });
  }

  const MAX_DURATION = 300; // 5 min
  const progress = Math.min((recorder.duration / MAX_DURATION) * 100, 100);

  return (
    <div className="flex flex-col gap-5 animate-slide-up px-1">
      {/* Header */}
      <div className="text-center pt-2">
        <p className="text-gray-400 text-sm uppercase tracking-widest font-medium mb-1">Step 4</p>
        <h2 className="text-2xl font-bold text-white">Record Your Flow</h2>
        <p className="text-gray-400 text-sm mt-1">Your voice is your instrument.</p>
      </div>

      {/* Mode toggle */}
      {!recorder.isRecording && !previewRecording && (
        <div className="flex gap-2 bg-rap-card rounded-2xl p-1 border border-rap-border">
          <button
            onClick={() => setMode('audio')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              mode === 'audio'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            🎙️ Audio Only
          </button>
          <button
            onClick={() => setMode('video')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              mode === 'video'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            📹 Video
          </button>
        </div>
      )}

      {/* Error message */}
      {recorder.error && (
        <div className="p-4 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-300 text-sm">
          <span className="mr-2">⚠️</span>{recorder.error}
        </div>
      )}

      {/* Preview recording */}
      {previewRecording ? (
        <div className="bg-rap-card rounded-2xl border border-purple-500/40 overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-rap-border">
            <p className="text-white font-bold">Preview Your Recording</p>
            <p className="text-gray-400 text-xs">{recorder.formatDuration(previewRecording.duration)} · {previewRecording.type}</p>
          </div>

          <div className="p-4 flex flex-col gap-4">
            {previewRecording.type === 'audio' ? (
              <audio
                ref={audioPlaybackRef}
                src={previewRecording.url}
                controls
                className="w-full"
                style={{ colorScheme: 'dark' }}
              />
            ) : (
              <video
                src={previewRecording.url}
                controls
                className="w-full rounded-xl max-h-48 object-cover bg-black"
              />
            )}

            <div className="flex gap-3">
              <button
                onClick={() => handleSaveToLibrary(previewRecording)}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold text-sm hover:scale-[1.01] transition-transform"
              >
                💾 Save to Library
              </button>
              <button
                onClick={handleDiscard}
                className="flex-1 py-3 rounded-2xl bg-rap-card border border-rap-border text-gray-400 font-semibold text-sm hover:border-red-500/50 hover:text-red-400 transition-all"
              >
                🗑️ Discard
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Recording UI */
        <div
          className={`
            relative flex flex-col items-center justify-center gap-6 rounded-2xl border
            p-8 transition-all duration-300
            ${recorder.isRecording
              ? 'border-red-500/60 bg-red-900/10'
              : 'border-rap-border bg-rap-card'
            }
          `}
        >
          {/* Video preview */}
          {mode === 'video' && recorder.isRecording && (
            <video
              ref={videoPreviewRef}
              autoPlay
              muted
              className="w-full max-h-36 rounded-xl object-cover bg-black mb-2"
            />
          )}

          {/* Mic visualization */}
          <div className="relative">
            <div
              className={`
                w-24 h-24 rounded-full flex items-center justify-center text-4xl
                transition-all duration-300
                ${recorder.isRecording
                  ? 'bg-red-600 shadow-[0_0_40px_rgba(239,68,68,0.6)]'
                  : 'bg-rap-border'
                }
                ${recorder.isRecording && !recorder.isPaused ? 'animate-pulse' : ''}
              `}
            >
              {mode === 'video' ? '📹' : '🎙️'}
            </div>
            {recorder.isRecording && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500" />
              </span>
            )}
          </div>

          {/* Timer */}
          <div className="text-center">
            <div className={`text-4xl font-mono font-bold ${recorder.isRecording ? 'text-red-400' : 'text-gray-600'}`}>
              {recorder.formattedDuration}
            </div>
            {recorder.isRecording && (
              <p className="text-red-400/60 text-xs mt-1 uppercase tracking-widest">
                {recorder.isPaused ? 'Paused' : 'Recording'}
              </p>
            )}
          </div>

          {/* Progress bar */}
          {recorder.isRecording && (
            <div className="w-full bg-rap-border rounded-full h-1">
              <div
                className="h-1 rounded-full bg-red-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-4 items-center">
            {!recorder.isRecording ? (
              <button
                onClick={handleStart}
                className="px-8 py-4 rounded-2xl bg-red-600 text-white font-bold text-base hover:bg-red-500 hover:scale-105 transition-all shadow-lg shadow-red-900/50"
              >
                ● Start Recording
              </button>
            ) : (
              <>
                {/* Pause/Resume */}
                <button
                  onClick={recorder.isPaused ? recorder.resumeRecording : recorder.pauseRecording}
                  className="w-12 h-12 rounded-full bg-rap-border text-white flex items-center justify-center hover:bg-gray-600 transition-colors"
                >
                  {recorder.isPaused ? '▶' : '⏸'}
                </button>

                {/* Stop */}
                <button
                  onClick={handleStop}
                  className="px-8 py-4 rounded-2xl bg-rap-card border-2 border-red-500 text-red-400 font-bold text-base hover:bg-red-900/30 transition-all"
                >
                  ■ Stop
                </button>

                {/* Cancel */}
                <button
                  onClick={recorder.cancelRecording}
                  className="w-12 h-12 rounded-full bg-rap-border text-gray-400 flex items-center justify-center hover:bg-gray-600 transition-colors"
                >
                  ✕
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Saved this session */}
      {savedThisSession.length > 0 && (
        <div className="bg-rap-card rounded-2xl border border-rap-border overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-4 py-3"
            onClick={() => setShowLibrary(!showLibrary)}
          >
            <span className="text-sm font-semibold text-gray-300">
              💾 Saved this session ({savedThisSession.length})
            </span>
            <span className="text-gray-500 text-xs">{showLibrary ? '▲' : '▼'}</span>
          </button>
          {showLibrary && (
            <div className="divide-y divide-rap-border border-t border-rap-border">
              {savedThisSession.map((rec, i) => (
                <div key={rec.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="text-base">{rec.type === 'video' ? '📹' : '🎙️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{rec.name}</p>
                    <p className="text-xs text-gray-500">{recorder.formatDuration(rec.duration)}</p>
                  </div>
                  {state.recordings.find((r) => r.id === rec.id) ? (
                    <span className="text-xs text-emerald-400">✓ Saved</span>
                  ) : (
                    <button
                      onClick={() => handleSaveToLibrary(rec)}
                      className="text-xs text-purple-400 hover:text-purple-300"
                    >
                      Save
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lyrics reference */}
      {state.lyrics && (
        <details className="group bg-rap-card rounded-2xl border border-rap-border overflow-hidden">
          <summary className="flex items-center justify-between px-4 py-3 cursor-pointer">
            <span className="text-sm font-semibold text-gray-300">📝 Your Lyrics</span>
            <span className="text-gray-500 text-xs group-open:hidden">▼ Show</span>
          </summary>
          <pre className="px-4 pb-4 text-xs text-gray-400 leading-relaxed font-mono whitespace-pre-wrap border-t border-rap-border pt-3">
            {state.lyrics}
          </pre>
        </details>
      )}

      {/* Continue */}
      <button
        onClick={handleContinue}
        disabled={recorder.isRecording}
        className={`
          w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase transition-all duration-200
          ${!recorder.isRecording
            ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.01]'
            : 'bg-rap-card text-gray-600 cursor-not-allowed border border-rap-border'
          }
        `}
      >
        {recorder.isRecording ? 'Finish recording first' : 'Reflect on Your Session →'}
      </button>
    </div>
  );
}
