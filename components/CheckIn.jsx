'use client';
import { useState } from 'react';
import { useApp, MOODS } from '@/context/AppContext';

export default function CheckIn() {
  const { state, dispatch } = useApp();
  const [selected, setSelected] = useState(state.moodBefore?.id || null);
  const [intensity, setIntensity] = useState(state.intensityBefore || 5);

  const selectedMood = MOODS.find((m) => m.id === selected);

  function handleContinue() {
    if (!selectedMood) return;
    dispatch({ type: 'SET_MOOD_BEFORE', payload: selectedMood });
    dispatch({ type: 'SET_INTENSITY_BEFORE', payload: intensity });
    dispatch({ type: 'GO_TO_STEP', payload: 1 });
  }

  const intensityLabel = (v) => {
    if (v <= 2) return 'Very Low';
    if (v <= 4) return 'Low';
    if (v <= 6) return 'Medium';
    if (v <= 8) return 'High';
    return 'Intense';
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up px-1">
      {/* Header */}
      <div className="text-center pt-2">
        <p className="text-gray-400 text-sm uppercase tracking-widest font-medium mb-1">Step 1</p>
        <h2 className="text-2xl font-bold text-white">How you feelin'?</h2>
        <p className="text-gray-400 text-sm mt-1">No judgment. Just truth.</p>
      </div>

      {/* Mood Grid */}
      <div className="grid grid-cols-3 gap-3">
        {MOODS.map((mood) => (
          <button
            key={mood.id}
            onClick={() => setSelected(mood.id)}
            className={`
              relative flex flex-col items-center justify-center gap-2
              p-4 rounded-2xl border-2 transition-all duration-200
              ${selected === mood.id
                ? `border-[${mood.color}] bg-gradient-to-b ${mood.bg} scale-[1.03]`
                : 'border-rap-border bg-rap-card hover:border-gray-600 hover:scale-[1.01]'
              }
            `}
            style={selected === mood.id ? { borderColor: mood.color, boxShadow: `0 0 16px ${mood.color}40` } : {}}
          >
            {selected === mood.id && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: mood.color }} />
            )}
            <span className="text-3xl">{mood.emoji}</span>
            <span
              className={`text-xs font-semibold tracking-wide uppercase
                ${selected === mood.id ? 'text-white' : 'text-gray-400'}
              `}
            >
              {mood.label}
            </span>
          </button>
        ))}
      </div>

      {/* Intensity Slider */}
      {selected && (
        <div className="bg-rap-card rounded-2xl p-5 border border-rap-border animate-fade-in">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-gray-300">Intensity</span>
            <span className="text-sm font-bold" style={{ color: selectedMood?.color }}>
              {intensityLabel(intensity)} ({intensity}/10)
            </span>
          </div>

          <div className="relative">
            <input
              type="range"
              min={1}
              max={10}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${selectedMood?.color} 0%, ${selectedMood?.color} ${(intensity - 1) * 11.11}%, #2a2a3a ${(intensity - 1) * 11.11}%, #2a2a3a 100%)`,
                accentColor: selectedMood?.color,
              }}
            />
            {/* Scale markers */}
            <div className="flex justify-between mt-2 px-0.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <span key={n} className={`text-[9px] ${n === intensity ? 'text-white font-bold' : 'text-gray-600'}`}>
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* Mood context message */}
          <div className={`mt-4 p-3 rounded-xl bg-gradient-to-r ${selectedMood?.bg} border border-white/5`}>
            <p className="text-xs text-gray-300 leading-relaxed">
              {getMoodMessage(selected, intensity)}
            </p>
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleContinue}
        disabled={!selected}
        className={`
          w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase
          transition-all duration-200
          ${selected
            ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.01] active:scale-[0.99]'
            : 'bg-rap-card text-gray-600 cursor-not-allowed border border-rap-border'
          }
        `}
      >
        {selected ? `Let's Flow →` : 'Pick your mood first'}
      </button>
    </div>
  );
}

function getMoodMessage(moodId, intensity) {
  const msgs = {
    anger: [
      "That heat you're feeling? It's energy. Let's channel it.",
      "Anger at high volume — the beat can hold it. Let's go.",
    ],
    stress: [
      "Pressure is real. Music is one of the best ways to release it.",
      "That stress is heavy. Drop it in the music — that's what it's for.",
    ],
    sadness: [
      "It's okay to feel this. Music has always been a place for sadness to breathe.",
      "The blues built some of the greatest music ever made. Let yours out.",
    ],
    focus: [
      "You're in the zone. Let's sharpen that focus with the right beat.",
      "Locked in. Let's turn that energy into something real.",
    ],
    neutral: [
      "Middle of the road. The beat might take you somewhere unexpected.",
      "No mood is the wrong mood to start. Let's see where the music leads.",
    ],
    calm: [
      "That peace is powerful. Let's make something beautiful with it.",
      "Calm and creative — the best state to be in. Let's ride it.",
    ],
  };
  const options = msgs[moodId] || msgs.neutral;
  return intensity > 6 ? options[1] : options[0];
}
