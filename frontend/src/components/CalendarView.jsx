import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { getMonthCalendar } from '../api';

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView({ selectedDate, onDateSelect, refreshTrigger }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthData, setMonthData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-indexed

  useEffect(() => {
    async function loadCalendar() {
      setLoading(true);
      setError('');
      try {
        const data = await getMonthCalendar(year, month);
        setMonthData(data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch calendar information.');
      } finally {
        setLoading(false);
      }
    }
    loadCalendar();
  }, [currentDate, refreshTrigger, year, month]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    onDateSelect(new Date().toISOString().split('T')[0]);
  };

  // Find day offset for grid alignment
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();

  const getSpecialDayBadgeClass = (name) => {
    switch (name) {
      case 'Amavasai': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'Pournami': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Ekadasi': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Pradosham': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Shasti': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Krithigai': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="w-full p-5 border border-slate-800 rounded-2xl bg-slate-900/50 backdrop-blur-xl">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-white tracking-wide">
            {MONTHS[month - 1]} {year}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 hover:bg-emerald-900/40 transition"
          >
            Today
          </button>
          <div className="flex items-center bg-slate-950/50 rounded-lg p-0.5 border border-slate-800/80">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {error && <div className="p-3 mb-4 rounded-lg bg-rose-950/30 border border-rose-900/30 text-rose-300 text-sm">{error}</div>}

      {/* Weekday Titles */}
      <div className="grid grid-cols-7 gap-2 mb-2 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-1">
            {day}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      {loading ? (
        <div className="grid grid-cols-7 gap-2 h-64 items-center justify-center">
          <div className="col-span-7 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500">Calculating Panchangam...</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {/* Pad prefix empty blocks */}
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square bg-transparent rounded-lg border border-transparent" />
          ))}

          {/* Active calendar days */}
          {monthData.map((dayInfo) => {
            const isSelected = selectedDate === dayInfo.date;
            const isToday = new Date().toISOString().split('T')[0] === dayInfo.date;
            const hasSpecialDays = dayInfo.special_days && dayInfo.special_days.length > 0;
            const hasRecipes = dayInfo.recipe_count > 0;

            return (
              <button
                key={dayInfo.date}
                onClick={() => onDateSelect(dayInfo.date)}
                className={`group relative flex flex-col justify-between aspect-square p-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-950/30 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white'
                    : isToday
                    ? 'bg-slate-800/40 border-slate-700 text-white'
                    : 'bg-slate-950/20 border-slate-900/60 hover:bg-slate-800/30 hover:border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {/* Day Number */}
                <span className={`text-sm font-semibold ${isToday ? 'text-emerald-400' : ''}`}>
                  {dayInfo.day}
                </span>

                {/* Auspicious Markers & Indicators */}
                <div className="flex flex-wrap gap-0.5 mt-auto">
                  {hasSpecialDays && (
                    <div className="flex flex-col gap-0.5 w-full">
                      {dayInfo.special_days.slice(0, 2).map((sp) => (
                        <span
                          key={sp}
                          className={`text-[8px] leading-tight font-medium px-1 py-0.5 rounded-md border text-center truncate ${getSpecialDayBadgeClass(sp)}`}
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recipe indicator badge */}
                {hasRecipes && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Legend Footer */}
      <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap gap-x-4 gap-y-2 justify-center text-[10px] text-slate-500 font-medium">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-rose-500/20 border border-rose-500/30 block" />
          <span>Amavasai</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-amber-500/20 border border-amber-500/30 block" />
          <span>Pournami</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/30 block" />
          <span>Ekadasi</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-blue-500/20 border border-blue-500/30 block" />
          <span>Pradosham</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-orange-500/20 border border-orange-500/30 block" />
          <span>Krithigai</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 block" />
          <span>Recipe Linked</span>
        </div>
      </div>
    </div>
  );
}
