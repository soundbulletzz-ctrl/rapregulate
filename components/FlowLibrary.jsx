'use client';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function FlowLibrary({ onClose }) {
  const { state, dispatch } = useApp();
  const { recordings } = state;
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [playingId, setPlayingId] = useState(null);

  function startRename(rec) {
    setEditingId(rec.id);
    setEditName(rec.name);
  }

  function saveRename(id) {
    dispatch({ type: 'RENAME_RECORDING', payload: { id, name: editName } });
    setEditingId(null);
  }

  function deleteRecording(id) {
    const rec = recordings.find((r) => r.id === id);
    if (rec?.url) URL.revokeObjectURL(rec.url);
    dispatch({ type: 'DELETE_RECORDING', payload: id });
    if (playingId === id) setPlayingId(null);
  }

  function downloadRecording(rec) {
    const a = document.createElement('a');
    a.href = rec.url;
    a.download = `${rec.name}.${rec.type === 'video' ? 'webm' : 'webm'}`;
    a.click();
  }

  if (recordings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
        <span className="text-5xl">🎙️</span>
        <p className="text-white font-bold text-lg">No recordings yet</p>
        <p className="text-gray-400 text-sm">Record your flow in Step 4 and save it here.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between pb-2">
        <div>
          <h3 className="text-white font-bold text-lg">My Flow Library</h3>
          <p className="text-gray-400 text-xs">{recordings.length} recording{recordings.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="space-y-3">
        {recordings.map((rec) => (
          <div
            key={rec.id}
            className="bg-rap-card rounded-2xl border border-rap-border overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="text-xl flex-shrink-0">{rec.type === 'video' ? '📹' : '🎙️'}</span>
              <div className="flex-1 min-w-0">
                {editingId === rec.id ? (
                  <div className="flex gap-2 items-center">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveRename(rec.id)}
                      autoFocus
                      className="flex-1 bg-rap-surface border border-purple-500/50 rounded-lg px-2 py-1 text-white text-sm focus:outline-none"
                    />
                    <button onClick={() => saveRename(rec.id)} className="text-xs text-emerald-400 font-semibold">Save</button>
                    <button onClick={() => setEditingId(null)} className="text-xs text-gray-500">✕</button>
                  </div>
                ) : (
                  <p className="text-white font-semibold text-sm truncate">{rec.name}</p>
                )}
                <p className="text-xs text-gray-500">
                  {rec.duration ? `${Math.floor(rec.duration / 60)}:${String(rec.duration % 60).padStart(2, '0')}` : '—'}
                  {' · '}
                  {new Date(rec.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => startRename(rec)}
                  className="w-8 h-8 rounded-lg bg-rap-surface flex items-center justify-center text-gray-400 hover:text-white transition-colors text-xs"
                  title="Rename"
                >
                  ✏️
                </button>
                <button
                  onClick={() => downloadRecording(rec)}
                  className="w-8 h-8 rounded-lg bg-rap-surface flex items-center justify-center text-gray-400 hover:text-white transition-colors text-xs"
                  title="Download"
                >
                  ⬇️
                </button>
                <button
                  onClick={() => deleteRecording(rec.id)}
                  className="w-8 h-8 rounded-lg bg-rap-surface flex items-center justify-center text-gray-400 hover:text-red-400 transition-colors text-xs"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>

            {/* Player */}
            <div className="px-4 pb-4">
              {rec.type === 'video' ? (
                <video
                  src={rec.url}
                  controls
                  className="w-full rounded-xl max-h-48 object-cover bg-black"
                />
              ) : (
                <audio
                  src={rec.url}
                  controls
                  className="w-full"
                  style={{ colorScheme: 'dark' }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
