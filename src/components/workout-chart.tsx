"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const TYPE_COLORS: Record<string, string> = {
  cardio:   "var(--color-chart-1)",
  strength: "var(--color-chart-2)",
  other:    "var(--color-chart-3)",
};

const chartConfig = {
  calories_burned: { label: "Calories Burned", color: "var(--color-chart-1)" },
  duration_min:    { label: "Duration (min)",   color: "var(--color-chart-2)" },
};

// ─── Radial "ring" showing total calories burned ────────────────────────────
export function WorkoutCalorieRing({
  workouts,
  goal = 500,
}: {
  workouts: any[];
  goal?: number;
}) {
  const totalBurned = workouts.reduce((s, w) => s + w.calories_burned, 0);
  const pct = Math.min((totalBurned / goal) * 100, 100);

  const data = [{ name: "burned", value: pct, fill: "var(--color-chart-1)" }];

  return (
    <Card className="flex flex-col bg-card border-border shadow-sm rounded-2xl p-1">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
          Calories Burned
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Goal: {goal} kcal
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center pb-2">
        <div className="relative w-[200px] h-[200px]">
          <RadialBarChart
            width={200}
            height={200}
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            data={data}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "hsl(0,0%,15%)" }} />
          </RadialBarChart>
          {/* Centre label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-foreground tabular-nums">
              {totalBurned.toFixed(0)}
            </span>
            <span className="text-xs text-muted-foreground">kcal</span>
          </div>
        </div>

        {/* Type summary pills */}
        <div className="flex gap-2 flex-wrap justify-center mt-1">
          {workouts.length === 0 ? (
            <span className="text-xs text-muted-foreground">No workouts yet</span>
          ) : (
            Array.from(new Set(workouts.map((w) => w.type))).map((type) => (
              <span
                key={type as string}
                className="text-[11px] px-2 py-0.5 rounded-full border border-border font-medium capitalize"
                style={{ color: TYPE_COLORS[(type as string).toLowerCase()] ?? "var(--color-chart-4)" }}
              >
                {type as string}
              </span>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Bar chart: calories + duration per session ─────────────────────────────
export function WorkoutSessionsChart({ workouts }: { workouts: any[] }) {
  const data = useMemo(
    () =>
      [...workouts].reverse().map((w, i) => ({
        label: w.name.length > 12 ? w.name.slice(0, 12) + "…" : w.name,
        calories_burned: w.calories_burned,
        duration_min: w.duration_min,
      })),
    [workouts]
  );

  if (data.length === 0) return null;

  return (
    <Card className="bg-card border border-border shadow-md rounded-2xl overflow-hidden">
      <CardHeader className="pb-4 border-b border-border/50">
        <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
          Sessions Overview
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Calories burned &amp; duration per session
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 pb-4">
        <ChartContainer config={chartConfig} className="h-[220px] w-full">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="hsl(0,0%,20%)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "hsl(0,0%,50%)", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "hsl(0,0%,50%)", fontSize: 11 }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="bg-popover border-border shadow-xl rounded-lg"
                />
              }
            />
            <Bar
              dataKey="calories_burned"
              name="Calories"
              fill="var(--color-chart-1)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="duration_min"
              name="Duration (min)"
              fill="var(--color-chart-2)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
