import React, { useState, useEffect } from 'react';
import { Trash2, CalendarRange, ListMusic, Utensils, AlertTriangle } from 'lucide-react';
import { getRecipes, deleteRecipe } from '../api';

export default function RecipeList({ refreshTrigger, onRecipeDeleted }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadRecipes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getRecipes();
      setRecipes(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch recipes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this recipe and its calendar schedule rules?")) return;
    
    try {
      await deleteRecipe(id);
      loadRecipes();
      if (onRecipeDeleted) onRecipeDeleted();
    } catch (err) {
      console.error(err);
      alert('Failed to delete recipe.');
    }
  };

  if (loading && recipes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-slate-800 rounded-2xl bg-slate-900/30 min-h-48">
        <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-3" />
        <span className="text-slate-500 text-xs">Loading database records...</span>
      </div>
    );
  }

  return (
    <div className="p-6 border border-slate-800 rounded-2xl bg-slate-900/50 backdrop-blur-xl space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
            <Utensils className="w-5 h-5 text-emerald-400" />
            <span>Recipe Catalog & Rules</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse, manage, and audit all your custom dynamic meal schedules.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-950 text-slate-400 border border-slate-800">
          {recipes.length} {recipes.length === 1 ? 'Recipe' : 'Recipes'} Mapped
        </span>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/30 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {recipes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[30rem] overflow-y-auto pr-1">
          {recipes.map((recipe) => (
            <div 
              key={recipe.id}
              className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 hover:border-slate-800 hover:bg-slate-950/70 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-white text-base tracking-wide leading-tight">
                    {recipe.name}
                  </h3>
                  <button
                    onClick={() => handleDelete(recipe.id)}
                    className="p-1.5 rounded-lg bg-rose-950/30 hover:bg-rose-600/20 text-rose-400 hover:text-rose-300 border border-rose-900/30 transition cursor-pointer"
                    title="Delete recipe and rules"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Recurrence Trigger Badge */}
                <div className="flex flex-wrap gap-1">
                  {recipe.rules.map((rule) => (
                    <span 
                      key={rule.id}
                      className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1 uppercase tracking-wider"
                    >
                      <CalendarRange className="w-3 h-3" />
                      Recurring: {rule.event_name}
                    </span>
                  ))}
                </div>

                {/* Ingredients list summary */}
                <div className="space-y-1 pt-1">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Ingredients</span>
                  <div className="flex flex-wrap gap-1">
                    {recipe.ingredients.map((ing, idx) => (
                      <span 
                        key={idx}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Instructions Summary */}
              {recipe.instructions && (
                <div className="pt-2 border-t border-slate-900/80 text-[11px] text-slate-500 italic line-clamp-2">
                  "{recipe.instructions}"
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center flex flex-col items-center justify-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-slate-600" />
          <div className="space-y-1">
            <h4 className="text-slate-400 font-bold text-sm">No Recipes Saved Yet</h4>
            <p className="text-slate-600 text-xs max-w-xs mx-auto">
              Scaffold your planner by typing or recording a voice note above to schedule your first meal.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
