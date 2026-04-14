'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useBeatEngine } from '@/hooks/useBeatEngine';
import BEATS from '@/lib/beatPatterns';

export default function BeatPlayer() {
  const { state, dispatch } = useApp();
  const { isPlaying, currentStep, start, stop, toggle } = useBeatEngine();
  const [activeBeat, setActiveBeat] = useState(state.selectedBeat || null);

  // Stop beat on unmount
  useEffect(() => () => stop(), [stop]);

  function selectBeat(beat) {
    setActiveBeat(beat);
    if (isPlaying) {
      stop();
      setTimeout(() => start(beat), 100);
    }
  }

  function handlePlayToggle() {
    if (!activeBeat) return;
    toggle(activeBeat);
  }

  function handleContinue() {
    if (!activeBeat) return;
    dispatch({ type: 'SELECT_BEAT', payload: activeBeat });
    stop();
    dispatch({ type: 'GO_TO_STEP', payload: 2 });
  }

  const suggestedBeat = activeBeat
    ? null
    : BEATS.find((b) => b.moodMatch.includes(state.moodBefore?.id));

  return (
    <div className="flex flex-col gap-5 animate-slide-up px-1">
      {/* Header */}
      <div className="text-center pt-2">
        <p className="text-gray-400 text-sm uppercase tracking-widest font-medium mb-1">Step 2</p>
        <h2 className="text-2xl font-bold text-white">Pick Your Beat</h2>
        <p className="text-gray-400 text-sm mt-1">
          The right rhythm regulates your nervous system.
        </p>
      </div>

      {/* Suggested banner */}
      {suggestedBeat && (
        <div
          className="flex items-center gap-3 p-3 rounded-xl border border-amber-500/30 bg-amber-900/20 cursor-pointer"
          onClick={() => selectBeat(suggestedBeat)}
        >
          <span className="text-2xl">{suggestedBeat.emoji}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-amber-400 font-medium uppercase tracking-wide">Suggested for you</p>
            <p className="text-sm text-white font-semibold truncate">{suggestedBeat.label}</p>
          </div>
          <span className="text-amber-400 text-lg">→</span>
        </div>
      )}

      {/* Beat Grid */}
      <div className="grid grid-cols-2 gap-3">
        {BEATS.map((beat) => {
          const isActive = activeBeat?.id === beat.id;
          const isCurrentlyPlaying = isActive && isPlaying;

          return (
            <button
              key={beat.id}
              onClick={() => selectBeat(beat)}
              className={`
                relative flex flex-col gap-2 p-4 rounded-2xl border-2 text-left
                transition-all duration-200
                ${isActive
                  ? `border-2 bg-gradient-to-b ${beat.gradient} scale-[1.02]`
                  : 'border-rap-border bg-rap-card hover:border-gray-600'
                }
              `}
              style={isActive ? { borderColor: beat.color, boxShadow: `0 0 20px ${beat.color}30` } : {}}
            >
              {/* Playing indicator */}
              {isCurrentlyPlaying && (
                <div className="absolute top-3 right-3 flex gap-0.5 items-end h-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-0.5 rounded-full animate-bounce-beat"
                      style={{
                        backgroundColor: beat.color,
                        animationDelay: `${i * 0.1}s`,
                        height: `${Math.random() * 12 + 6}px`,
                      }}
                    />
                  ))}
                </div>
              )}

              <span className="text-2xl">{beat.emoji}</span>
              <div>
                <p className="text-sm font-bold text-white">{beat.label}</p>
                <p className="text-xs font-medium" style={{ color: beat.color }}>{beat.bpm} BPM</p>
              </div>
              <p className="text-xs text-gray-500 leading-snug">{beat.description}</p>
            </button>
          );
        })}
      </div>

      {/* Player Controls */}
      {activeBeat && (
        <div
          className={`rounded-2xl border p-4 transition-all duration-300 bg-gradient-to-b ${activeBeat.gradient}`}
          style={{ borderColor: `${activeBeat.color}60` }}
        >
          <div className="flex items-center gap-4">
            {/* Play/Stop Button */}
            <button
              onClick={handlePlayToggle}
              className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold transition-all duration-200 hover:scale-105 active:scale-95 flex-shrink-0"
              style={{
                backgroundColor: activeBeat.color,
                boxShadow: isPlaying ? `0 0 20px ${activeBeat.color}80` : 'none',
              }}
            >
              {isPlaying ? '⏹' : '▶'}
            </button>

            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-base truncate">{activeBeat.label}</p>
              <p className="text-gray-400 text-xs">{activeBeat.bpm} BPM · {activeBeat.description}</p>

              {/* Step sequencer visualizer */}
              <div className="flex gap-0.5 mt-2">
                {Array.from({ length: 16 }).map((_, i) => {
                  const hasKick = activeBeat.pattern.K[i] > 0;
                  const hasSnare = activeBeat.pattern.S[i] > 0;
                  const hasHat = activeBeat.pattern.H[i] > 0 || activeBeat.pattern.O[i] > 0;
                  const isCurrentlyActive = isPlaying && i === currentStep;

                  return (
                    <div
                      key={i}
                      className={`flex-1 rounded-sm transition-all duration-75 ${
                        isCurrentlyActive ? 'scale-y-125' : ''
                      }`}
                      style={{
                        height: '16px',
                        backgroundColor: isCurrentlyActive
                          ? activeBeat.color
                          : hasKick
                            ? `${activeBeat.color}cc`
                            : hasSnare
                              ? `${activeBeat.color}88`
                              : hasHat
                                ? `${activeBeat.color}44`
                                : '#2a2a3a',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        disabled={!activeBeat}
        className={`
          w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase
          transition-all duration-200
          ${activeBeat
            ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.01] active:scale-[0.99]'
            : 'bg-rap-card text-gray-600 cursor-not-allowed border border-rap-border'
          }
        `}
      >
        {activeBeat ? 'Write My Flow →' : 'Choose a beat first'}
      </button>
    </div>
  );
}
