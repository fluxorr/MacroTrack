"use client";

import { useState } from "react";
import { format, subDays, addDays } from "date-fns";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Activity, Flame, Plus, Trash2, Copy,
  ClipboardCheck, Star, X, Dumbbell, Timer, Zap, Footprints,
  MapPin, TrendingUp,
  MessageCircleDashed,
} from "lucide-react";
import { toast } from "sonner";
import CountUp from "react-countup";

import {
  addLogEntry, deleteLogEntry, addFavoriteMeal, deleteFavoriteMeal,
  addWorkoutLog, deleteWorkoutLog,
} from "@/app/actions";
import { DailyMacroCompositionChart, MealsBreakdownChart } from "@/components/macro-chart";
import { WorkoutCalorieRing, WorkoutSessionsChart } from "@/components/workout-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// ─── type badge colours ──────────────────────────────────────────────────────
const TYPE_STYLES: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  cardio: { bg: "bg-red-500/15", text: "text-red-400", icon: <Flame size={12} /> },
  strength: { bg: "bg-blue-500/15", text: "text-blue-400", icon: <Dumbbell size={12} /> },
  other: { bg: "bg-purple-500/15", text: "text-purple-400", icon: <Activity size={12} /> },
};

const WORKOUT_PLACEHOLDER = `{
  "activity": {
    "name": "Morning Run",
    "type": "cardio",
    "duration_min": 30,
    "distance_km": 5,
    "steps": 6000,
    "intensity": "moderate",
    "calories_burned": 320
  }
}`;

export function DashboardClient({
  dateStr,
  currentDate,
  logs,
  totalCalories,
  totalProtein,
  totalCarbs,
  totalFat,
  favoriteMeals,
  workouts,
}: {
  dateStr: string;
  currentDate: Date;
  logs: any[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  favoriteMeals: any[];
  workouts: any[];
}) {
  const [isPending, setIsPending] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // workout form state
  const [workoutPending, setWorkoutPending] = useState(false);
  const [workoutJson, setWorkoutJson] = useState("");

  const prevDate = format(subDays(currentDate, 1), "yyyy-MM-dd");
  const nextDate = format(addDays(currentDate, 1), "yyyy-MM-dd");

  // ─── food handlers ──────────────────────────────────────────────────────────
  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    if (!jsonInput.trim()) return;
    setIsPending(true);
    const result = await addLogEntry(jsonInput, dateStr);
    setIsPending(false);
    if (result.success) {
      toast.success("Meal successfully logged! 🎉");
      setJsonInput("");
    } else {
      toast.error("Format error: " + result.error);
    }
  }

  async function handleDelete(id: string) {
    const promise = deleteLogEntry(id);
    toast.promise(promise, {
      loading: "Deleting meal...",
      success: "Meal deleted.",
      error: "Could not delete meal.",
    });
  }

  function handleCopyJson(log: any) {
    const payload = {
      ingredients: log.ingredients.map((ing: any) => ({
        name: ing.name, quantity_g: ing.quantity_g, calories: ing.calories,
        protein_g: ing.protein_g, carbs_g: ing.carbs_g, fat_g: ing.fat_g,
      })),
      total: { calories: log.totalCalories, protein_g: log.totalProtein, carbs_g: log.totalCarbs, fat_g: log.totalFat },
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedId(log.id);
    toast.success("JSON copied!");
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleAddFavorite(log: any) {
    const mealName = prompt("Name this favorite meal:");
    if (!mealName) return;
    const payload = {
      ingredients: log.ingredients.map((ing: any) => ({
        name: ing.name, quantity_g: ing.quantity_g, calories: ing.calories,
        protein_g: ing.protein_g, carbs_g: ing.carbs_g, fat_g: ing.fat_g,
      })),
      total: { calories: log.totalCalories, protein_g: log.totalProtein, carbs_g: log.totalCarbs, fat_g: log.totalFat },
    };
    toast.promise(addFavoriteMeal(mealName, JSON.stringify(payload, null, 2), log.totalCalories), {
      loading: "Saving favorite...", success: "Saved to quick meals!", error: "Failed to save.",
    });
  }

  async function handleRemoveFavorite(id: string) {
    if (!confirm("Remove this favorite meal?")) return;
    toast.promise(deleteFavoriteMeal(id), {
      loading: "Removing...", success: "Removed.", error: "Failed to remove.",
    });
  }

  function handleQuickAdd(json: string) {
    setJsonInput(json);
    toast("Quick meal loaded! Modify if needed and click Save.");
  }

  // ─── workout handlers ───────────────────────────────────────────────────────
  async function handleAddWorkout(e: React.FormEvent) {
    e.preventDefault();
    if (!workoutJson.trim()) return;
    setWorkoutPending(true);
    const result = await addWorkoutLog(workoutJson, dateStr);
    setWorkoutPending(false);
    if (result.success) {
      toast.success("Workout logged! 💪");
      setWorkoutJson("");
    } else {
      toast.error("Format error: " + result.error);
    }
  }

  async function handleDeleteWorkout(id: string) {
    toast.promise(deleteWorkoutLog(id), {
      loading: "Deleting workout...", success: "Workout removed.", error: "Could not delete.",
    });
  }

  const totalCaloriesBurned = workouts.reduce((s, w) => s + w.calories_burned, 0);
  const totalWorkoutMin = workouts.reduce((s, w) => s + w.duration_min, 0);

  return (
    <div className="max-w-4xl mx-auto p-4 md:px-8 md:py-10 space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-24">

      {/* ── Header / Date Navigation ─────────────────────────────────────────── */}
      <header className="flex flex-col sm:flex-row gap-4 items-center justify-between pb-4 border-b border-border/50">
        <h1 className="text-3xl font-bold tracking-tight bg-linear-to-r from-foreground to-foreground/90 bg-clip-text text-transparent">
          MacroTrack
        </h1>
        <Link href="https://chatgpt.com/g/g-69bfe6e7f8fc81919cdcd8f8f0095b45-macrotrack/c/69c00129-20a4-8320-9ecf-2a1d6e4e0e27" target="_blank" rel="noopener noreferrer">
          <Button variant="ghost" size="sm" className="text-xs md:text-sm hover:underline hover:underline-offset-4 cursor-pointer" >
            <MessageCircleDashed className="w-4 h-4 mr-2 " />
            MacroGPT
          </Button>
        </Link>
        <div className="flex w-full sm:w-auto items-center justify-between space-x-2 bg-secondary p-1 rounded-full border border-border shadow-sm">
          <Link href={`/?date=${prevDate}`}>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-accent text-accent-foreground shrink-0">
              <ChevronLeft size={16} />
            </Button>
          </Link>
          <span className="font-semibold text-sm px-3 text-foreground tracking-tight whitespace-nowrap">
            {format(currentDate, "MMM dd, yyyy")}
          </span>
          <Link href={`/?date=${nextDate}`}>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-accent text-accent-foreground shrink-0">
              <ChevronRight size={16} />
            </Button>
          </Link>
        </div>
      </header>

      {/* ── Nutrition Summary Cards ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: "Calories", value: totalCalories, unit: "kcal", icon: <Flame className="w-4 h-4 md:w-5 md:h-5 text-red-500" /> },
          { label: "Protein", value: totalProtein, unit: "g", icon: <Activity className="w-4 h-4 md:w-5 md:h-5 text-blue-500" /> },
          { label: "Carbs", value: totalCarbs, unit: "g", icon: <Activity className="w-4 h-4 md:w-5 md:h-5 text-emerald-500" /> },
          { label: "Fat", value: totalFat, unit: "g", icon: <Activity className="w-4 h-4 md:w-5 md:h-5 text-amber-500" /> },
        ].map((stat) => (
          <Card key={stat.label} className="bg-card border-border shadow-sm hover:border-primary/20 transition-all hover:scale-[1.02]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-3 md:p-4">
              <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
              <div className="text-xl md:text-2xl font-bold text-foreground tabular-nums">
                <CountUp end={stat.value} decimals={stat.label === "Calories" ? 0 : 1} duration={1.5} />
                <span className="text-[10px] md:text-xs text-muted-foreground font-normal ml-1">{stat.unit}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Macro Chart + Meals Logged ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <DailyMacroCompositionChart
          totalProtein={totalProtein}
          totalCarbs={totalCarbs}
          totalFat={totalFat}
          totalCalories={totalCalories}
        />

        <div className="space-y-3 flex flex-col h-full mt-2 md:mt-0">
          <h2 className="text-base md:text-lg font-bold border-b border-border pb-2 text-foreground flex items-center justify-between">
            Meals Logged
            <span className="text-[11px] md:text-xs font-normal text-muted-foreground bg-accent px-2 py-0.5 rounded-full">{logs.length} entries</span>
          </h2>
          {logs.length === 0 ? (
            <div className="text-muted-foreground text-sm italic py-8 text-center bg-card border border-border shadow-sm rounded-lg flex-1 flex items-center justify-center">
              No entries for this date.
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[350px] pr-1 md:pr-2 custom-scrollbar">
              {logs.map((log) => (
                <Card key={log.id} className="bg-accent/20 border-border hover:bg-accent/40 transition-colors group relative overflow-hidden">
                  <div className="absolute top-2 right-2 flex space-x-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => handleAddFavorite(log)} className="h-7 w-7 md:h-6 md:w-6 text-muted-foreground hover:text-amber-500 hover:bg-muted bg-background/50 md:bg-transparent shadow-sm md:shadow-none" title="Save as Favorite">
                      <Star size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleCopyJson(log)} className="h-7 w-7 md:h-6 md:w-6 text-muted-foreground hover:text-foreground hover:bg-muted bg-background/50 md:bg-transparent shadow-sm md:shadow-none">
                      {copiedId === log.id ? <ClipboardCheck size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(log.id)} className="h-7 w-7 md:h-6 md:w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/20 bg-background/50 md:bg-transparent shadow-sm md:shadow-none">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                  <CardHeader className="py-2.5 px-3 md:px-4 pr-16 flex flex-row justify-between items-center border-b border-border/50 bg-accent/10">
                    <span className="text-[13px] md:text-sm font-semibold text-foreground">{format(new Date(log.createdAt), "h:mm a")}</span>
                    <span className="text-[11px] md:text-xs font-mono text-primary font-semibold">{log.totalCalories.toFixed(0)} kcal</span>
                  </CardHeader>
                  <CardContent className="p-3 md:p-4 py-2">
                    <ul className="space-y-1.5 md:space-y-1">
                      {log.ingredients.map((ing: any) => (
                        <li key={ing.id} className="flex justify-between text-[11px] md:text-xs items-center group/ing">
                          <span className="text-foreground/80 group-hover/ing:text-foreground transition-colors line-clamp-1 pr-2">
                            {ing.name} <span className="text-muted-foreground">({ing.quantity_g}g)</span>
                          </span>
                          <span className="font-mono text-muted-foreground group-hover/ing:text-foreground transition-colors whitespace-nowrap">{ing.calories} kcal</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <MealsBreakdownChart logs={logs} />

      {/* ── Log Food ─────────────────────────────────────────────────────────── */}
      <Card className="bg-card border-border shadow-md">
        <CardHeader className="pb-3 md:pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle>Log Food</CardTitle>
              <CardDescription className="text-muted-foreground text-xs md:text-sm">Paste JSON or use Quick Add.</CardDescription>
            </div>
            <div className="flex overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 space-x-2 custom-scrollbar">
              {favoriteMeals.length === 0 ? (
                <div className="text-xs text-muted-foreground/50 py-1">No favorite meals yet. Star a meal below!</div>
              ) : (
                favoriteMeals.map((meal) => (
                  <div key={meal.id} className="relative group/fav shrink-0">
                    <Button variant="outline" size="sm" onClick={() => handleQuickAdd(meal.jsonPayload)} className="text-[11px] md:text-xs h-7 md:h-8 border-dashed border-border hover:border-primary/50 bg-accent/20 pr-6">
                      <Star className="w-3 h-3 mr-1 text-amber-500" /> {meal.name}
                    </Button>
                    <button onClick={() => handleRemoveFavorite(meal.id)} className="absolute right-0.5 top-0.5 bottom-0.5 px-1.5 flex items-center justify-center rounded bg-background/50 hover:bg-destructive hover:text-destructive-foreground opacity-50 hover:opacity-100 transition-all text-muted-foreground">
                      <X size={10} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddLog} className="space-y-4">
            <div className="space-y-2 relative">
              <Label htmlFor="jsonInput" className="text-foreground text-xs md:text-sm">JSON Payload</Label>
              <textarea
                id="jsonInput"
                name="jsonInput"
                required
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                className="w-full h-32 md:h-48 rounded-md border border-input bg-background px-3 py-2 text-[11px] md:text-sm font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-inner"
                placeholder={`{\n  "ingredients": [\n    {\n      "name": "raw white rice",\n      ...\n    }\n  ],\n...}`}
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-full bg-foreground text-background hover:bg-foreground/90 font-semibold shadow-sm transition-all focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98]">
              {isPending ? "Saving..." : <><Plus className="mr-2 w-4 h-4" /> Save Meal</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ════════════════════════════════════════════════════════════════════════
          WORKOUT SECTION
      ════════════════════════════════════════════════════════════════════════ */}

      {/* ── Workout Summary Cards ─────────────────────────────────────────────── */}
      <div className="pt-2 border-t border-border/50">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground mb-5 flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-blue-400" />
          Workout
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          {[
            { label: "Burned", value: totalCaloriesBurned, unit: "kcal", icon: <Flame className="w-4 h-4 text-orange-500" /> },
            { label: "Duration", value: totalWorkoutMin, unit: "min", icon: <Timer className="w-4 h-4 text-blue-400" /> },
            { label: "Sessions", value: workouts.length, unit: "", icon: <Zap className="w-4 h-4 text-purple-400" /> },
            {
              label: "Steps",
              value: workouts.reduce((s, w) => s + (w.steps ?? 0), 0),
              unit: "",
              icon: <Footprints className="w-4 h-4 text-emerald-400" />,
            },
          ].map((stat) => (
            <Card key={stat.label} className="bg-card border-border shadow-sm hover:border-primary/20 transition-all hover:scale-[1.02]">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3 md:p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                {stat.icon}
              </CardHeader>
              <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
                <div className="text-xl md:text-2xl font-bold text-foreground tabular-nums">
                  <CountUp end={stat.value} decimals={0} duration={1.5} />
                  {stat.unit && <span className="text-[10px] md:text-xs text-muted-foreground font-normal ml-1">{stat.unit}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Workout Charts ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <WorkoutCalorieRing workouts={workouts} goal={500} />

          {/* ── Workout Log List ────────────────────────────────────────────────── */}
          <div className="space-y-3 flex flex-col h-full mt-2 md:mt-0">
            <h3 className="text-base md:text-lg font-bold border-b border-border pb-2 text-foreground flex items-center justify-between">
              Sessions
              <span className="text-[11px] md:text-xs font-normal text-muted-foreground bg-accent px-2 py-0.5 rounded-full">{workouts.length} logged</span>
            </h3>
            {workouts.length === 0 ? (
              <div className="text-muted-foreground text-sm italic py-8 text-center bg-card border border-border shadow-sm rounded-lg flex-1 flex items-center justify-center">
                No workouts logged today. Get moving! 🏃
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[350px] pr-1 custom-scrollbar">
                {workouts.map((w) => {
                  const typeKey = w.type?.toLowerCase() ?? "other";
                  const typeStyle = TYPE_STYLES[typeKey] ?? TYPE_STYLES.other;
                  return (
                    <Card key={w.id} className="bg-accent/20 border-border hover:bg-accent/40 transition-colors group relative overflow-hidden">
                      <div className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteWorkout(w.id)} className="h-7 w-7 md:h-6 md:w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/20 bg-background/50 md:bg-transparent shadow-sm md:shadow-none">
                          <Trash2 size={14} />
                        </Button>
                      </div>
                      <CardHeader className="py-2.5 px-3 md:px-4 pr-10 flex flex-row justify-between items-center border-b border-border/50 bg-accent/10">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${typeStyle.bg} ${typeStyle.text}`}>
                            {typeStyle.icon} {w.type}
                          </span>
                          <span className="text-[13px] md:text-sm font-semibold text-foreground truncate max-w-[120px]">{w.name}</span>
                        </div>
                        <span className="text-[11px] md:text-xs font-mono text-orange-400 font-semibold">{w.calories_burned} kcal</span>
                      </CardHeader>
                      <CardContent className="p-3 md:p-4 py-2">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Timer size={11} className="shrink-0" />
                            <span>{w.duration_min} min</span>
                          </div>
                          {w.intensity && (
                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground capitalize">
                              <TrendingUp size={11} className="shrink-0" />
                              <span>{w.intensity}</span>
                            </div>
                          )}
                          {w.distance_km != null && (
                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                              <MapPin size={11} className="shrink-0" />
                              <span>{w.distance_km} km</span>
                            </div>
                          )}
                          {w.steps != null && w.steps > 0 && (
                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                              <Footprints size={11} className="shrink-0" />
                              <span>{w.steps.toLocaleString()} steps</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <WorkoutSessionsChart workouts={workouts} />

        {/* ── Log Workout ────────────────────────────────────────────────────── */}
        <Card className="bg-card border-border shadow-md mt-6">
          <CardHeader className="pb-3 md:pb-4">
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-blue-400" /> Log Workout
            </CardTitle>
            <CardDescription className="text-muted-foreground text-xs md:text-sm">
              Paste the activity JSON payload below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddWorkout} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="workoutJson" className="text-foreground text-xs md:text-sm">JSON Payload</Label>
                <textarea
                  id="workoutJson"
                  name="workoutJson"
                  required
                  value={workoutJson}
                  onChange={(e) => setWorkoutJson(e.target.value)}
                  className="w-full h-44 md:h-56 rounded-md border border-input bg-background px-3 py-2 text-[11px] md:text-sm font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-inner"
                  placeholder={WORKOUT_PLACEHOLDER}
                />
              </div>
              <Button
                type="submit"
                disabled={workoutPending}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-sm transition-all active:scale-[0.98]"
              >
                {workoutPending ? "Saving..." : <><Plus className="mr-2 w-4 h-4" /> Save Workout</>}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
