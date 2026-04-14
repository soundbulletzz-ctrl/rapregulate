'use client';
import { useApp } from '@/context/AppContext';

const STEPS = [
  { id: 0, label: 'Check In', icon: '🫀' },
  { id: 1, label: 'Beat',     icon: '🥁' },
  { id: 2, label: 'Write',    icon: '✍️' },
  { id: 3, label: 'Record',   icon: '🎙️' },
  { id: 4, label: 'Reflect',  icon: '🪞' },
];

export default function StepProgress() {
  const { state, dispatch } = useApp();
  const { step } = state;

  // Dashboard (step 5) shows full bar
  if (step === 5) return null;

  return (
    <div className="w-full px-4 pt-4 pb-2">
      {/* Progress bar */}
      <div className="relative flex items-center justify-between mb-1">
        {/* Connector line */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-rap-border z-0" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-gradient-to-r from-purple-500 to-rap-gold z-0 transition-all duration-500"
          style={{ width: `${step > 0 ? (step / (STEPS.length - 1)) * 100 : 0}%` }}
        />

        {STEPS.map((s) => {
          const done = s.id < step;
          const active = s.id === step;
          const canNav = s.id < step; // allow going back

          return (
            <button
              key={s.id}
              onClick={() => canNav && dispatch({ type: 'GO_TO_STEP', payload: s.id })}
              disabled={!canNav && !active}
              className={`
                relative z-10 flex flex-col items-center gap-1
                ${canNav ? 'cursor-pointer' : 'cursor-default'}
              `}
            >
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm
                  border-2 transition-all duration-300
                  ${active
                    ? 'border-purple-500 bg-purple-900/60 shadow-[0_0_12px_rgba(124,58,237,0.8)] scale-110'
                    : done
                      ? 'border-rap-gold bg-amber-900/40 text-rap-gold'
                      : 'border-rap-border bg-rap-card text-gray-600'
                  }
                `}
              >
                {done ? '✓' : s.icon}
              </div>
              <span
                className={`text-[10px] font-medium tracking-wide
                  ${active ? 'text-purple-400' : done ? 'text-amber-400' : 'text-gray-600'}
                `}
              >
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
