/**
 * Beat patterns for the Web Audio API synthesizer.
 * Each pattern is 16 steps (1/16th notes per measure).
 * Steps array: 0 = silent, 1 = light, 2 = medium, 3 = hard
 *
 * Track keys: K=kick, S=snare, H=closed hihat, O=open hihat, C=clap
 */

export const BEATS = [
  {
    id: 'calm',
    label: 'Calm',
    emoji: '🌊',
    bpm: 65,
    color: '#10B981',
    gradient: 'from-emerald-900/60 to-emerald-800/30',
    description: 'Slow & soothing — perfect for winding down',
    moodMatch: ['sadness', 'calm', 'neutral'],
    pattern: {
      K: [3, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0],
      S: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
      H: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
      C: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
  {
    id: 'focus',
    label: 'Focus',
    emoji: '🎯',
    bpm: 87,
    color: '#8B5CF6',
    gradient: 'from-purple-900/60 to-purple-800/30',
    description: 'Steady groove — lock in and flow',
    moodMatch: ['focus', 'neutral', 'stress'],
    pattern: {
      K: [3, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 2, 0, 1, 0],
      S: [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
      H: [2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
      C: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
  {
    id: 'energy',
    label: 'Energy Drop',
    emoji: '🔥',
    bpm: 112,
    color: '#F59E0B',
    gradient: 'from-amber-900/60 to-orange-800/30',
    description: 'High energy — release what you\'re holding',
    moodMatch: ['anger', 'stress', 'focus'],
    pattern: {
      K: [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 1, 3, 0],
      S: [0, 0, 0, 0, 3, 0, 1, 0, 0, 0, 1, 0, 3, 0, 0, 2],
      H: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      O: [0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 3, 0],
      C: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1],
    },
  },
  {
    id: 'emotional',
    label: 'Emotional',
    emoji: '💜',
    bpm: 72,
    color: '#EC4899',
    gradient: 'from-pink-900/60 to-pink-800/30',
    description: 'Feel it all — let the music hold you',
    moodMatch: ['sadness', 'stress', 'neutral'],
    pattern: {
      K: [3, 0, 0, 0, 0, 0, 2, 0, 3, 0, 0, 0, 0, 0, 1, 0],
      S: [0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 0],
      H: [1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2],
      C: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    },
  },
  {
    id: 'trap',
    label: 'Trap Mode',
    emoji: '⚡',
    bpm: 140,
    color: '#EF4444',
    gradient: 'from-red-900/60 to-red-800/30',
    description: 'Trap hi-hats — rapid fire your thoughts',
    moodMatch: ['anger', 'energy', 'focus'],
    pattern: {
      K: [3, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0],
      S: [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
      H: [2, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2],
      O: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      C: [0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 0],
    },
  },
  {
    id: 'lofi',
    label: 'Lo-Fi Chill',
    emoji: '🎵',
    bpm: 75,
    color: '#06B6D4',
    gradient: 'from-cyan-900/60 to-cyan-800/30',
    description: 'Lo-fi vibes — study, reflect, breathe',
    moodMatch: ['calm', 'neutral', 'focus'],
    pattern: {
      K: [3, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0],
      S: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 1],
      H: [1, 0, 2, 0, 1, 0, 0, 2, 1, 0, 1, 0, 0, 2, 1, 0],
      O: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0],
      C: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
];

export default BEATS;
