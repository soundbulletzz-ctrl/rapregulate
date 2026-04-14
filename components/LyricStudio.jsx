'use client';
import { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { getAssistLines } from '@/lib/rapLines';

const WRITING_PROMPTS = [
  "What's been on your mind lately?",
  "Tell your story. No filters.",
  "What do you wish you could say out loud?",
  "Describe this moment in your own words.",
  "What do you need to release right now?",
  "Write a verse to your past self.",
  "What truth have you been keeping inside?",
];

export default function LyricStudio() {
  const { state, dispatch } = useApp();
  const [lyrics, setLyrics] = useState(state.lyrics || '');
  const [assistLines, setAssistLines] = useState([]);
  const [showAssist, setShowAssist] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [charCount, setCharCount] = useState(state.lyrics?.length || 0);
  const [prompt] = useState(WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)]);
  const textareaRef = useRef(null);

  const mood = state.moodBefore;
  const beat = state.selectedBeat;

  function handleChange(e) {
    const val = e.target.value;
    setLyrics(val);
    setCharCount(val.length);
    dispatch({ type: 'SET_LYRICS', payload: val });
  }

  function generateAssist() {
    setIsGenerating(true);
    setShowAssist(true);
    setTimeout(() => {
      const lines = getAssistLines(mood?.id || 'neutral', 4);
      setAssistLines(lines);
      setIsGenerating(false);
    }, 600);
  }

  function insertLine(line) {
    const cleaned = line.endsWith(' /') ? line.slice(0, -2) + '\n' : line + '\n';
    const ta = textareaRef.current;
    const pos = ta ? ta.selectionStart : lyrics.length;
    const newLyrics = lyrics.slice(0, pos) + cleaned + lyrics.slice(pos);
    setLyrics(newLyrics);
    setCharCount(newLyrics.length);
    dispatch({ type: 'SET_LYRICS', payload: newLyrics });
    setShowAssist(false);

    // Focus back on textarea
    setTimeout(() => {
      if (ta) {
        ta.focus();
        ta.setSelectionRange(pos + cleaned.length, pos + cleaned.length);
      }
    }, 50);
  }

  function clearLyrics() {
    setLyrics('');
    setCharCount(0);
    dispatch({ type: 'SET_LYRICS', payload: '' });
    textareaRef.current?.focus();
  }

  function handleContinue() {
    dispatch({ type: 'SET_LYRICS', payload: lyrics });
    dispatch({ type: 'GO_TO_STEP', payload: 3 });
  }

  const wordCount = lyrics.trim() ? lyrics.trim().split(/\s+/).length : 0;
  const lineCount = lyrics.trim() ? lyrics.trim().split('\n').filter(Boolean).length : 0;

  return (
    <div className="flex flex-col gap-5 animate-slide-up px-1">
      {/* Header */}
      <div className="text-center pt-2">
        <p className="text-gray-400 text-sm uppercase tracking-widest font-medium mb-1">Step 3</p>
        <h2 className="text-2xl font-bold text-white">Drop Your Flow</h2>
        <p className="text-gray-400 text-sm mt-1 italic">"{prompt}"</p>
      </div>

      {/* Context bar */}
      {(mood || beat) && (
        <div className="flex gap-2">
          {mood && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rap-card border border-rap-border">
              <span className="text-sm">{mood.emoji}</span>
              <span className="text-xs text-gray-400">{mood.label}</span>
            </div>
          )}
          {beat && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rap-card border"
              style={{ borderColor: `${beat.color}60` }}
            >
              <span className="text-sm">{beat.emoji}</span>
              <span className="text-xs font-medium" style={{ color: beat.color }}>{beat.label}</span>
            </div>
          )}
        </div>
      )}

      {/* Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={lyrics}
          onChange={handleChange}
          placeholder="Start writing... or tap AI Assist below"
          className="
            w-full min-h-[220px] bg-rap-card border border-rap-border rounded-2xl
            p-4 text-white text-base leading-relaxed resize-none
            placeholder-gray-600 focus:outline-none focus:border-purple-500/60
            focus:shadow-[0_0_0_2px_rgba(124,58,237,0.2)] transition-all duration-200
            font-mono
          "
          spellCheck={false}
        />

        {/* Clear button */}
        {lyrics.length > 0 && (
          <button
            onClick={clearLyrics}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-rap-border text-gray-400 text-xs flex items-center justify-center hover:bg-red-900/40 hover:text-red-400 transition-colors"
          >
            ✕
          </button>
        )}

        {/* Stats */}
        <div className="absolute bottom-3 right-4 flex gap-3">
          <span className="text-[10px] text-gray-600">{wordCount}w</span>
          <span className="text-[10px] text-gray-600">{lineCount}L</span>
          <span className="text-[10px] text-gray-600">{charCount}c</span>
        </div>
      </div>

      {/* AI Assist */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <button
            onClick={generateAssist}
            className="flex-1 py-3 px-4 rounded-2xl border border-purple-500/50 bg-purple-900/20 text-purple-300 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-purple-900/40 transition-all duration-200"
          >
            {isGenerating ? (
              <>
                <span className="animate-spin">⟳</span> Generating...
              </>
            ) : (
              <>✨ AI Assist</>
            )}
          </button>
          <button
            onClick={() => {
              setShowAssist(false);
              setAssistLines([]);
            }}
            className={`px-4 py-3 rounded-2xl border border-rap-border bg-rap-card text-gray-400 text-sm transition-all ${showAssist ? 'visible' : 'invisible'}`}
          >
            Close
          </button>
        </div>

        {/* Assist lines */}
        {showAssist && (
          <div className="bg-rap-card rounded-2xl border border-purple-500/30 overflow-hidden animate-fade-in">
            <div className="px-4 py-3 border-b border-rap-border">
              <p className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                Tap a line to add it → remix it in your own words
              </p>
            </div>
            {isGenerating ? (
              <div className="flex items-center justify-center py-8 text-gray-500">
                <span className="animate-pulse">Crafting your lines...</span>
              </div>
            ) : (
              <div className="divide-y divide-rap-border">
                {assistLines.map((line, i) => (
                  <button
                    key={i}
                    onClick={() => insertLine(line)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-purple-900/20 hover:text-white transition-colors font-mono leading-relaxed"
                  >
                    <span className="text-purple-500 mr-2 text-xs">+</span>
                    {line}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Freestyle tip */}
      {lyrics.length === 0 && !showAssist && (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-rap-card/50 border border-rap-border/50">
          <span className="text-lg">💡</span>
          <p className="text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-400">Freestyle tip:</strong> Don't overthink it. Write how you talk.
            Rhymes are optional — what matters is that it's real.
          </p>
        </div>
      )}

      {/* Continue */}
      <button
        onClick={handleContinue}
        className="w-full py-4 rounded-2xl font-bold text-base tracking-wide uppercase bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200"
      >
        {lyrics.trim() ? 'Record My Flow →' : 'Skip to Recording →'}
      </button>
    </div>
  );
}
