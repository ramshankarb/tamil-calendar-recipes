import React, { useState, useEffect } from 'react';
import { Clock, BookOpen, Check, HelpCircle, UtensilsCrossed, Calendar } from 'lucide-react';

export default function DailyRecipe({ selectedDate, refreshTrigger, onMapRecipeClick }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkedIngredients, setCheckedIngredients] = useState({});

  useEffect(() => {
    async function loadDailyInfo() {
      setLoading(true);
      setError('');
      try {
        // Query database for selected date metadata and matching recipes
        const res = await fetch(`/api/calendar/today?date=${selectedDate}`);
        if (!res.ok) throw new Error("Failed to load daily recipes");
        const json = await res.json();
        setData(json);
        
        // Reset ingredient checklist
        setCheckedIngredients({});
      } catch (err) {
        console.error(err);
        setError("Unable to load recipes for this date.");
      } finally {
        setLoading(false);
      }
    }
    
    if (selectedDate) {
      loadDailyInfo();
    }
  }, [selectedDate, refreshTrigger]);

  const toggleIngredient = (recipeId, idx) => {
    const key = `${recipeId}-${idx}`;
    setCheckedIngredients(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return "";
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(isoStr).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-slate-800 rounded-2xl bg-slate-900/40 min-h-64">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-4" />
        <span className="text-slate-400 text-sm">Aligning Panchangam rules...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 border border-rose-950/40 rounded-2xl bg-rose-950/10 text-rose-300 text-center">
        <HelpCircle className="w-8 h-8 mx-auto mb-2 text-rose-400" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const { calendar, recipes } = data;
  const isAuspicious = calendar.special_days && calendar.special_days.length > 0;

  return (
    <div className="space-y-6">
      {/* Panchangam Daily Header Card */}
      <div className="p-5 border border-slate-800/80 rounded-2xl bg-slate-950/40 shadow-inner flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>Panchangam Details</span>
          </div>
          <h3 className="text-lg font-bold text-white leading-tight">
            {formatDate(selectedDate)}
          </h3>
          <div className="flex flex-wrap gap-2 text-xs text-slate-400 pt-1">
            <span className="bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
              Tithi: <strong className="text-slate-200">{calendar.tithi}</strong>
            </span>
            <span className="bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
              Nakshatram: <strong className="text-slate-200">{calendar.nakshatram}</strong>
            </span>
          </div>
        </div>

        {/* Special Days Alert Badge */}
        {isAuspicious ? (
          <div className="flex flex-col gap-1 items-start md:items-end">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Auspicious Occasion
            </span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {calendar.special_days.map((sp) => (
                <span 
                  key={sp}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                >
                  {sp}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <span className="text-xs text-slate-500 self-start md:self-center bg-slate-900/50 px-2.5 py-1.5 rounded-lg border border-slate-800/60 font-medium">
            Ordinary Day
          </span>
        )}
      </div>

      {/* Linked Recipes List */}
      {recipes.length > 0 ? (
        <div className="space-y-6">
          {recipes.map((recipe) => (
            <div 
              key={recipe.id} 
              className="border border-slate-800 rounded-2xl bg-gradient-to-br from-slate-900/80 to-slate-950/80 overflow-hidden shadow-xl"
            >
              {/* Recipe Ribbon */}
              <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest font-display">
                    Scheduled Recipe
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {recipe.rules.map(rule => (
                    <span 
                      key={rule.id}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase"
                    >
                      Rule: {rule.event_name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recipe Body */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
                {/* Ingredients Check-sheet */}
                <div className="md:col-span-2 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Ingredients Checklist
                  </h4>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {recipe.ingredients.map((ing, idx) => {
                      const isChecked = checkedIngredients[`${recipe.id}-${idx}`];
                      return (
                        <button
                          key={idx}
                          onClick={() => toggleIngredient(recipe.id, idx)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left text-sm transition ${
                            isChecked
                              ? 'bg-slate-900/20 border-slate-800 text-slate-500 line-through'
                              : 'bg-slate-950/40 border-slate-800/80 text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <span>{ing}</span>
                          <span className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                            isChecked 
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                              : 'border-slate-800 bg-slate-950'
                          }`}>
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cook instructions */}
                <div className="md:col-span-3 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h1 className="text-2xl font-black text-white leading-tight">
                      {recipe.name}
                    </h1>
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Preparation Guidelines
                      </h4>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-950/30 p-4 rounded-xl border border-slate-900/80">
                        {recipe.instructions || "No custom instructions saved. Cook according to traditional methods."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 border border-dashed border-slate-800 rounded-2xl bg-slate-950/10 text-center flex flex-col items-center justify-center space-y-4">
          <BookOpen className="w-10 h-10 text-slate-600" />
          <div className="space-y-1">
            <h4 className="text-white font-bold text-base">No Recipes Linked</h4>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">
              There are no recipes mapped to the events occurring on this date ({calendar.special_days.join(', ') || "No special events"}).
            </p>
          </div>
          <button
            onClick={onMapRecipeClick}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition"
          >
            Create a Schedule Rule
          </button>
        </div>
      )}
    </div>
  );
}
