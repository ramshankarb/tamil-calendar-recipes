import React, { useState } from 'react';
import { Keyboard, Mic, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import AudioRecorder from './AudioRecorder';
import { submitTextNote, submitAudioNote } from '../api';

export default function NoteInput({ onRuleCreated }) {
  const [activeTab, setActiveTab] = useState('text'); // 'text' or 'audio'
  const [noteText, setNoteText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [parsedResult, setParsedResult] = useState(null);

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setProcessing(true);
    setError('');
    setParsedResult(null);

    try {
      const data = await submitTextNote(noteText);
      setParsedResult(data);
      setNoteText('');
      if (onRuleCreated) onRuleCreated();
    } catch (err) {
      console.error(err);
      setError('Failed to process your text note. Please check your network.');
    } finally {
      setProcessing(false);
    }
  };

  const handleAudioSubmit = async (audioBlob) => {
    setProcessing(true);
    setError('');
    setParsedResult(null);

    try {
      const data = await submitAudioNote(audioBlob);
      setParsedResult(data);
      if (onRuleCreated) onRuleCreated();
    } catch (err) {
      console.error(err);
      setError('Failed to transcribe and parse your audio recording.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-6 border border-slate-800 rounded-2xl bg-slate-900/50 backdrop-blur-xl space-y-6 shadow-xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span>Add Smart Recipe Rule</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Map your recipes to recurring Tamil Calendar events using text or audio.
        </p>
      </div>

      {/* Tabs Selector */}
      <div className="flex bg-slate-950/50 p-1 rounded-xl border border-slate-800/80">
        <button
          onClick={() => { setActiveTab('text'); setParsedResult(null); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'text' 
              ? 'bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 shadow-sm' 
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>Text Note</span>
        </button>
        <button
          onClick={() => { setActiveTab('audio'); setParsedResult(null); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'audio' 
              ? 'bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 shadow-sm' 
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>Voice Recorder</span>
        </button>
      </div>

      {/* Main Tab Panel */}
      {activeTab === 'text' ? (
        <form onSubmit={handleTextSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Type your recipe mapping instructions
            </label>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              disabled={processing}
              placeholder="Example: 'For Ammavaasai, prepare Drumstick Sambhar with ingredients Drumstick, Tamarind, Toor Dal, and spices.'"
              className="w-full h-28 p-3 rounded-xl border border-slate-800 bg-slate-950/40 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 resize-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={processing || !noteText.trim()}
            className="w-full py-3 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white disabled:text-slate-500 shadow-lg disabled:shadow-none hover:shadow-emerald-950/20 transition cursor-pointer flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Parsing note with AI...
              </>
            ) : (
              <>
                <span>Parse & Create Rule</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <AudioRecorder 
          onRecordingComplete={handleAudioSubmit} 
          isProcessing={processing} 
        />
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 text-xs text-rose-300 bg-rose-950/20 border border-rose-900/40 rounded-lg">
          {error}
        </div>
      )}

      {/* Smart Parsing Success Result Preview */}
      {parsedResult && (
        <div className="p-4 border border-emerald-950/30 rounded-xl bg-emerald-950/10 space-y-3 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest">
            <CheckCircle2 className="w-4 h-4" />
            <span>Successfully Created Rule!</span>
          </div>
          
          {parsedResult.transcription && (
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Transcription</span>
              <p className="text-xs text-slate-400 italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                "{parsedResult.transcription}"
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Dish Name</span>
              <span className="text-sm font-bold text-white">{parsedResult.recipe.name}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Target Event</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 inline-block">
                {parsedResult.recipe.rules[0]?.event_name || parsedResult.parsed.target_event}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Extracted Ingredients</span>
            <div className="flex flex-wrap gap-1">
              {parsedResult.recipe.ingredients.map((ing, idx) => (
                <span 
                  key={idx} 
                  className="text-xs px-2 py-1 rounded bg-slate-950/60 border border-slate-900 text-slate-300"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
