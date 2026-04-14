'use client';
import { useState } from 'react';
import { useApp, MOODS } from '@/context/AppContext';

const REFLECTION_PROMPTS = [
  "What came up for you in that session?",
  "What did you discover about yourself?",
  "What surprised you about how that felt?",
  "One word to describe this moment:",
  "How does your body feel right now?",
];

export default function Reflection() {
  const { state, dispatch } = useApp();
  const [selectedMood, setSelectedMood] = useState(null);
  const [intensity, setIntensity] = useState(5);
  const [note, setNote] = useState('');
  const [prompt] = useState(REFLECTION_PROMPTS[Math.floor(Math.random() * REFLECTION_PROMPTS.length)]);

  const beforeMood = state.moodBefore;
  const beforeIntensity = state.intensityBefore;

  function handleComplete() {
    if (!selectedMood) return;
    dispatch({ type: 'SET_MOOD_AFTER', payload: selectedMood });
    dispatch({ type: 'SET_INTENSITY_AFTER', payload: intensity });
    dispatch({ type: 'COMPLETE_SESSION' });
  }

  // Compute shift
  const scoreDiff = selectedMood
    ? (selectedMood.score + (10 - intensity) / 2) - (beforeMood?.score + (10 - beforeIntensity) / 2)
    : 0;

  const shiftLabel =
    scoreDiff > 2 ? { text: 'Major shift ✨', color: '#10B981' }
    : scoreDiff > 0.5 ? { text: 'Feeling better 🌱', color: '#34D399' }
    : scoreDiff < -2 ? { text: 'Still processing 💜', color: '#8B5CF6' }
    : scoreDiff < -0.5 ? { text: 'In the feels 🌊', color: '#3B82F6' }
    : { text: 'Holding steady 🎯', color: '#F59E0B' };

  return (
    <div className="flex flex-col gap-6 animate-slide-up px-1">
      {/* Header */}
      <div className="text-center pt-2">
        <p className="text-gray-400 text-sm uppercase tracking-widest font-medium mb-1">Step 5</p>
        <h2 className="text-2xl font-bold text-white">How You Feelin' Now?</h2>
        <p className="text-gray-400 text-sm mt-1">Check in with yourself after your session.</p>
      </div>

      {/* Before state reminder */}
      {beforeMood && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-rap-card border border-rap-border">
          <div className="flex items-center gap-2">
            <span className="text-xl">{beforeMood.emoji}</span>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">You started</p>
              <p className="text-sm text-white font-semibold">{beforeMood.label} · {beforeIntensity}/10</p>
            </div>
          </div>
          <span className="text-gray-600 mx-2">→</span>
          <div className="flex-1">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Now?</p>
            <p className="text-sm text-gray-300 font-semibold">
              {selectedMood ? `${selectedMood.emoji} ${selectedMood.label}` : '...'}
            </p>
          </div>
        </div>
      )}

      {/* Mood Grid */}
      <div className="grid grid-cols-3 gap-3">
        {MOODS.map((mood) => (
          <button
            key={mood.id}
            onClick={() => setSelectedMood(mood)}
            className={`
              relative flex flex-col items-center justify-center gap-2
              p-4 rounded-2xl border-2 transition-all duration-200
              ${selectedMood?.id === mood.id
                ? `bg-gradient-to-b ${mood.bg} scale-[1.03]`
                : 'border-rap-border bg-rap-card hover:border-gray-600'
              }
            `}
            style={selectedMood?.id === mood.id ? { borderColor: mood.color, boxShadow: `0 0 16px ${mood.color}40` } : {}}
          >
            <span className="text-3xl">{mood.emoji}</span>
            <span className={`text-xs font-semibold uppercase tracking-wide ${selectedMood?.id === mood.id ? 'text-white' : 'text-gray-400'}`}>
              {mood.label}
            </span>
          </button>
        ))}
      </div>

      {/* Intensity + shift preview */}
      {selectedMood && (
        <div className="bg-rap-card rounded-2xl p-5 border border-rap-border space-y-4 animate-fade-in">
          {/* Intensity */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-300">Intensity</span>
              <span className="text-sm font-bold" style={{ color: selectedMood.color }}>
                {intensity}/10
              </span>
            </div>
            <input
              type="range" min={1} max={10} value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${selectedMood.color} 0%, ${selectedMood.color} ${(intensity - 1) * 11.11}%, #2a2a3a ${(intensity - 1) * 11.11}%, #2a2a3a 100%)`,
                accentColor: selectedMood.color,
              }}
            />
          </div>

          {/* Shift indicator */}
          <div
            className="flex items-center justify-center py-3 px-4 rounded-xl"
            style={{ backgroundColor: `${shiftLabel.color}20`, border: `1px solid ${shiftLabel.color}40` }}
          >
            <span className="font-bold text-sm" style={{ color: shiftLabel.color }}>
              {shiftLabel.text}
            </span>
          </div>
        </div>
      )}

      {/* Reflection note */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {prompt}
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional — just for you. Not stored anywhere else."
          className="
            w-full min-h-[100px] bg-rap-card border border-rap-border rounded-2xl
            p-4 text-white text-sm leading-relaxed resize-none
            placeholder-gray-600 focus:outline-none focus:border-purple-500/60 transition-all
          "
        />
      </div>

      {/* Complete */}
      <button
        onClick={handleComplete}
        disabled={!selectedMood}
        className={`
          w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase transition-all duration-200
          ${selectedMood
            ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-black shadow-lg shadow-amber-900/40 hover:scale-[1.01] active:scale-[0.99]'
            : 'bg-rap-card text-gray-600 cursor-not-allowed border border-rap-border'
          }
        `}
      >
        {selectedMood ? 'Complete Session 🏆' : 'Select how you feel'}
      </button>
    </div>
  );
}
