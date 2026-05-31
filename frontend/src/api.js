/**
 * API service for communicating with the Tamil Calendar Recipes backend
 */

export async function getTodayCalendar() {
  const res = await fetch("/api/calendar/today");
  if (!res.ok) throw new Error("Failed to fetch today's calendar data");
  return res.json();
}

export async function getMonthCalendar(year, month) {
  const res = await fetch(`/api/calendar/month?year=${year}&month=${month}`);
  if (!res.ok) throw new Error("Failed to fetch month calendar data");
  return res.json();
}

export async function submitTextNote(text) {
  const res = await fetch("/api/notes/text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error("Failed to save recipe from text note");
  return res.json();
}

export async function submitAudioNote(audioBlob) {
  const formData = new FormData();
  formData.append("file", audioBlob, "recording.wav");
  
  const res = await fetch("/api/notes/audio", {
    method: "POST",
    body: formData
  });
  if (!res.ok) throw new Error("Failed to transcribe and parse audio note");
  return res.json();
}

export async function getRecipes() {
  const res = await fetch("/api/recipes");
  if (!res.ok) throw new Error("Failed to fetch saved recipes");
  return res.json();
}

export async function deleteRecipe(recipeId) {
  const res = await fetch(`/api/recipes/${recipeId}`, {
    method: "DELETE"
  });
  if (!res.ok) throw new Error("Failed to delete recipe");
  return res.json();
}
