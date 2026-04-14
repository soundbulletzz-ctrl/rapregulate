'use client';
import { createContext, useContext, useReducer } from 'react';

// ─────────────────────────────────────────────
// State shape
// ─────────────────────────────────────────────
const MOODS = [
  { id: 'anger',   label: 'Angry',   emoji: '😤', color: '#EF4444', bg: 'from-red-900/40 to-red-800/20',   score: 2 },
  { id: 'stress',  label: 'Stressed',emoji: '😰', color: '#F97316', bg: 'from-orange-900/40 to-orange-800/20', score: 3 },
  { id: 'sadness', label: 'Sad',     emoji: '😔', color: '#3B82F6', bg: 'from-blue-900/40 to-blue-800/20',  score: 4 },
  { id: 'neutral', label: 'Neutral', emoji: '😐', color: '#6B7280', bg: 'from-gray-800/40 to-gray-700/20',  score: 5 },
  { id: 'focus',   label: 'Focused', emoji: '🎯', color: '#8B5CF6', bg: 'from-purple-900/40 to-purple-800/20', score: 7 },
  { id: 'calm',    label: 'Calm',    emoji: '😌', color: '#10B981', bg: 'from-emerald-900/40 to-emerald-800/20', score: 9 },
];

const initialState = {
  step: 0,           // 0=checkin 1=beat 2=lyric 3=record 4=reflect 5=dashboard
  moodBefore: null,
  moodAfter: null,
  intensityBefore: 5,
  intensityAfter: 5,
  selectedBeat: null,
  lyrics: '',
  recordings: [],    // { id, name, url, type, timestamp, duration }
  sessions: [],      // completed sessions for dashboard
};

// ─────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'GO_TO_STEP':
      return { ...state, step: action.payload };

    case 'SET_MOOD_BEFORE':
      return { ...state, moodBefore: action.payload };

    case 'SET_INTENSITY_BEFORE':
      return { ...state, intensityBefore: action.payload };

    case 'SET_MOOD_AFTER':
      return { ...state, moodAfter: action.payload };

    case 'SET_INTENSITY_AFTER':
      return { ...state, intensityAfter: action.payload };

    case 'SELECT_BEAT':
      return { ...state, selectedBeat: action.payload };

    case 'SET_LYRICS':
      return { ...state, lyrics: action.payload };

    case 'ADD_RECORDING':
      return { ...state, recordings: [action.payload, ...state.recordings] };

    case 'DELETE_RECORDING':
      return {
        ...state,
        recordings: state.recordings.filter((r) => r.id !== action.payload),
      };

    case 'RENAME_RECORDING':
      return {
        ...state,
        recordings: state.recordings.map((r) =>
          r.id === action.payload.id ? { ...r, name: action.payload.name } : r
        ),
      };

    case 'COMPLETE_SESSION': {
      const session = {
        id: Date.now(),
        date: new Date().toISOString(),
        moodBefore: state.moodBefore,
        moodAfter: state.moodAfter,
        intensityBefore: state.intensityBefore,
        intensityAfter: state.intensityAfter,
        beat: state.selectedBeat,
        lyricsLength: state.lyrics.length,
      };
      return {
        ...state,
        sessions: [...state.sessions, session],
        step: 5,
      };
    }

    case 'NEW_SESSION':
      return {
        ...state,
        step: 0,
        moodBefore: null,
        moodAfter: null,
        intensityBefore: 5,
        intensityAfter: 5,
        selectedBeat: null,
        lyrics: '',
      };

    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch, MOODS }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { MOODS };
