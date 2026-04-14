'use client';
import { useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, ReferenceLine
} from 'recharts';

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="bg-rap-card rounded-2xl border border-rap-border p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-gray-500 uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-2xl font-bold" style={{ color: color || 'white' }}>{value}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { state, dispatch } = useApp();
  const { sessions, recordings } = state;

  const hasData = sessions.length > 0;

  // Chart data
  const chartData = useMemo(() =>
    sessions.map((s, i) => ({
      session: i + 1,
      before: s.intensityBefore,
      after: s.intensityAfter,
      shift: s.intensityAfter - s.intensityBefore,
      date: new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })),
  [sessions]);

  // Stats
  const avgShift = useMemo(() => {
    if (!sessions.length) return 0;
    return sessions.reduce((acc, s) => acc + (s.intensityAfter - s.intensityBefore), 0) / sessions.length;
  }, [sessions]);

  const streak = sessions.length; // simplified streak for MVP
  const totalMinutes = sessions.length * 5; // rough estimate

  const mostUsedBeat = useMemo(() => {
    if (!sessions.length) return null;
    const counts = sessions.reduce((acc, s) => {
      if (s.beat) acc[s.beat.label] = (acc[s.beat.label] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [sessions]);

  const recentSession = sessions[sessions.length - 1];
  const totalShiftPositive = sessions.filter(s => s.intensityAfter < s.intensityBefore).length;

  // Tooltip custom
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-rap-surface border border-rap-border rounded-xl p-3 text-xs">
          <p className="text-gray-400 mb-1">Session {label}</p>
          {payload.map((p) => (
            <p key={p.dataKey} style={{ color: p.color }}>
              {p.dataKey === 'before' ? 'Before' : 'After'}: {p.value}/10
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up pb-6 px-1">
      {/* Header */}
      <div className="text-center pt-4">
        {sessions.length > 0 && recentSession && (
          <div className="mb-3 p-3 rounded-2xl bg-gradient-to-r from-amber-900/40 to-amber-800/20 border border-amber-500/30">
            <p className="text-amber-400 font-bold text-base">Session Complete 🏆</p>
            <p className="text-gray-300 text-sm mt-0.5">
              {recentSession.moodBefore?.emoji} {recentSession.moodBefore?.label}
              {' → '}
              {recentSession.moodAfter?.emoji} {recentSession.moodAfter?.label}
            </p>
          </div>
        )}
        <h2 className="text-2xl font-bold text-white">Your Progress</h2>
        <p className="text-gray-400 text-sm mt-1">Every session is a step forward.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon="🔥" label="Sessions" value={sessions.length}
          sub={`${streak > 1 ? `${streak} session streak` : 'Keep going!'}`}
          color="#F59E0B"
        />
        <StatCard
          icon="📈" label="Avg Shift"
          value={avgShift !== 0 ? `${avgShift > 0 ? '+' : ''}${avgShift.toFixed(1)}` : '—'}
          sub={avgShift < 0 ? 'Feeling calmer' : avgShift > 0 ? 'Still processing' : 'No data yet'}
          color={avgShift <= 0 ? '#10B981' : '#8B5CF6'}
        />
        <StatCard
          icon="🎙️" label="Recordings" value={recordings.length}
          sub="Saved flows"
          color="#8B5CF6"
        />
        <StatCard
          icon="✅" label="Improved"
          value={sessions.length ? `${Math.round((totalShiftPositive / sessions.length) * 100)}%` : '—'}
          sub="Sessions felt better after"
          color="#10B981"
        />
      </div>

      {/* Mood chart */}
      {hasData ? (
        <div className="bg-rap-card rounded-2xl border border-rap-border overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <p className="text-sm font-bold text-white">Mood Intensity — Before vs After</p>
            <p className="text-xs text-gray-500">Lower = calmer. The gap is your regulation.</p>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="session" tick={{ fill: '#6B7280', fontSize: 10 }}
                  tickLine={false} axisLine={false}
                />
                <YAxis
                  domain={[0, 10]} tick={{ fill: '#6B7280', fontSize: 10 }}
                  tickLine={false} axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone" dataKey="before" stroke="#EF4444"
                  strokeWidth={2} dot={{ fill: '#EF4444', r: 4 }}
                  name="Before"
                />
                <Line
                  type="monotone" dataKey="after" stroke="#10B981"
                  strokeWidth={2} dot={{ fill: '#10B981', r: 4 }}
                  name="After"
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-4 justify-center mt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-0.5 bg-red-500 rounded" />
                <span className="text-xs text-gray-500">Before</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-0.5 bg-emerald-500 rounded" />
                <span className="text-xs text-gray-500">After</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-rap-card rounded-2xl border border-dashed border-rap-border p-8 text-center">
          <p className="text-3xl mb-2">📊</p>
          <p className="text-gray-400 text-sm">Complete more sessions to see your progress chart.</p>
        </div>
      )}

      {/* Shift bar chart */}
      {chartData.length > 1 && (
        <div className="bg-rap-card rounded-2xl border border-rap-border overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <p className="text-sm font-bold text-white">Regulation Shift Per Session</p>
            <p className="text-xs text-gray-500">Negative = calmer after. That's the goal.</p>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="session" tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#12121a', border: '1px solid #2a2a3a', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <ReferenceLine y={0} stroke="#2a2a3a" />
                <Bar dataKey="shift" radius={[4, 4, 0, 0]} name="Intensity Shift">
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.shift <= 0 ? '#10B981' : '#8B5CF6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Session history */}
      {sessions.length > 0 && (
        <div className="bg-rap-card rounded-2xl border border-rap-border overflow-hidden">
          <div className="px-4 py-3 border-b border-rap-border">
            <p className="text-sm font-bold text-white">Session History</p>
          </div>
          <div className="divide-y divide-rap-border max-h-72 overflow-y-auto">
            {[...sessions].reverse().map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <span className="text-lg">{s.moodBefore?.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm text-white font-medium">{s.moodBefore?.label}</span>
                    <span className="text-gray-600 text-xs">→</span>
                    <span className="text-sm text-white font-medium">{s.moodAfter?.label}</span>
                    <span className="text-lg ml-0.5">{s.moodAfter?.emoji}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{new Date(s.date).toLocaleDateString()}</span>
                    {s.beat && (
                      <span className="text-xs text-gray-500">· {s.beat.emoji} {s.beat.label}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-sm font-bold ${s.intensityAfter < s.intensityBefore ? 'text-emerald-400' : 'text-purple-400'}`}>
                    {s.intensityAfter < s.intensityBefore ? '↓' : s.intensityAfter > s.intensityBefore ? '↑' : '→'}
                    {Math.abs(s.intensityAfter - s.intensityBefore)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flow library button */}
      {recordings.length > 0 && (
        <div className="bg-rap-card rounded-2xl border border-purple-500/30 p-4 flex items-center gap-3">
          <span className="text-2xl">🎙️</span>
          <div className="flex-1">
            <p className="text-sm font-bold text-white">My Flow Library</p>
            <p className="text-xs text-gray-400">{recordings.length} recording{recordings.length !== 1 ? 's' : ''} saved</p>
          </div>
          <FlowLibraryInline />
        </div>
      )}

      {/* New session CTA */}
      <button
        onClick={() => dispatch({ type: 'NEW_SESSION' })}
        className="w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.01] transition-all duration-200"
      >
        Start New Session 🎤
      </button>

      {mostUsedBeat && (
        <p className="text-center text-xs text-gray-600">
          Your go-to beat: <span className="text-gray-400 font-medium">{mostUsedBeat}</span>
        </p>
      )}
    </div>
  );
}

// Inline library modal toggle
function FlowLibraryInline() {
  return (
    <span className="text-xs text-purple-400 font-semibold">View →</span>
  );
}
