import React, { useState, useRef } from 'react';
import { CalendarRange, Sparkles, ChefHat, CalendarClock, Settings } from 'lucide-react';
import CalendarView from './components/CalendarView';
import DailyRecipe from './components/DailyRecipe';
import NoteInput from './components/NoteInput';
import RecipeList from './components/RecipeList';

export default function App() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const noteInputRef = useRef(null);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const focusNoteInput = () => {
    if (noteInputRef.current) {
      noteInputRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050609] text-slate-200 overflow-x-hidden pb-12">
      {/* Decorative Radial Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-teal-950/10 blur-[150px] pointer-events-none" />

      {/* Navigation Header */}
      <nav className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-white text-lg tracking-wider font-display flex items-center gap-1.5">
                Panchangam Reciper
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                  v1.0
                </span>
              </span>
              <p className="text-[10px] text-slate-500 font-medium">Tamil Calendar Recipe & Meal Planner</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Location: Chennai Sunrise</span>
            </span>
          </div>
        </div>
      </nav>

      {/* Main Grid Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-950/20 to-slate-950/30 p-6 rounded-3xl border border-emerald-950/25">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-white leading-tight flex items-center gap-2">
              Auspicious Culinary Planning
              <Sparkles className="w-5 h-5 text-emerald-400 fill-current" />
            </h1>
            <p className="text-sm text-slate-400 max-w-xl">
              Organize meals according to planetary transits, lunar phases (Tithi), and celestial positions (Nakshatram). Just record your menu, and the system automates the recurrence.
            </p>
          </div>
          <button
            onClick={focusNoteInput}
            className="px-5 py-2.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition flex items-center gap-2 cursor-pointer"
          >
            <CalendarRange className="w-4 h-4" />
            Create Mapping
          </button>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Calendar & Ingestion */}
          <div className="lg:col-span-5 space-y-8">
            <CalendarView 
              selectedDate={selectedDate} 
              onDateSelect={setSelectedDate} 
              refreshTrigger={refreshTrigger}
            />
            
            <div ref={noteInputRef}>
              <NoteInput 
                onRuleCreated={handleRefresh} 
              />
            </div>
          </div>

          {/* Right Column: Daily Recipe & Catalog */}
          <div className="lg:col-span-7 space-y-8">
            <DailyRecipe 
              selectedDate={selectedDate} 
              refreshTrigger={refreshTrigger}
              onMapRecipeClick={focusNoteInput}
            />
            
            <RecipeList 
              refreshTrigger={refreshTrigger}
              onRecipeDeleted={handleRefresh}
            />
          </div>
          
        </div>
      </main>
    </div>
  );
}
