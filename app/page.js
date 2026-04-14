'use client';
import { useState } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import StepProgress from '@/components/StepProgress';
import CheckIn from '@/components/CheckIn';
import BeatPlayer from '@/components/BeatPlayer';
import LyricStudio from '@/components/LyricStudio';
import RecordingStudio from '@/components/RecordingStudio';
import Reflection from '@/components/Reflection';
import Dashboard from '@/components/Dashboard';
import FlowLibrary from '@/components/FlowLibrary';

function AppShell() {
  const { state, dispatch } = useApp();
  const { step, recordings } = state;
  const [showLibrary, setShowLibrary] = useState(false);

  const STEP_COMPONENTS = [
    <CheckIn key="checkin" />,
    <BeatPlayer key="beat" />,
    <LyricStudio key="lyric" />,
    <RecordingStudio key="record" />,
    <Reflection key="reflect" />,
    <Dashboard key="dashboard" />,
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top nav */}
      <header className="sticky top-0 z-50 bg-rap-bg/95 backdrop-blur-md border-b border-rap-border">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => dispatch({ type: 'GO_TO_STEP', payload: step === 5 ? 5 : 0 })}
            className="flex items-center gap-2"
          >
            <span
              className="text-xl font-black tracking-tighter"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                background: 'linear-gradient(135deg, #7C3AED, #F5A623)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              RapRegulate
            </span>
          </button>

          {/* Right nav */}
          <div className="flex items-center gap-2">
            {recordings.length > 0 && (
              <button
                onClick={() => setShowLibrary(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rap-card border border-rap-border text-gray-300 text-xs font-medium hover:border-purple-500/50 transition-colors"
              >
                🎙️ <span>{recordings.length}</span>
              </button>
            )}
            {step > 0 && step < 5 && (
              <button
                onClick={() => dispatch({ type: 'GO_TO_STEP', payload: step - 1 })}
                className="w-8 h-8 rounded-full bg-rap-card border border-rap-border text-gray-400 flex items-center justify-center text-sm hover:text-white transition-colors"
              >
                ←
              </button>
            )}
            {step === 5 && (
              <button
                onClick={() => dispatch({ type: 'NEW_SESSION' })}
                className="px-3 py-1.5 rounded-full bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 transition-colors"
              >
                + New
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Progress bar (steps 0–4) */}
      <div className="max-w-lg mx-auto w-full">
        <StepProgress />
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-4">
        {showLibrary ? (
          <div className="animate-slide-up">
            <button
              onClick={() => setShowLibrary(false)}
              className="flex items-center gap-2 text-gray-400 text-sm mb-4 hover:text-white transition-colors"
            >
              ← Back
            </button>
            <FlowLibrary onClose={() => setShowLibrary(false)} />
          </div>
        ) : (
          STEP_COMPONENTS[step] || STEP_COMPONENTS[0]
        )}
      </main>

      {/* Bottom safe area spacer for mobile */}
      <div className="h-6 safe-bottom" />
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
