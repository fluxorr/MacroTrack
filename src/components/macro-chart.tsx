"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, Label, LineChart, Line } from "recharts";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
  protein: {
    label: "Protein",
    color: "var(--color-chart-1)",
  },
  carbs: {
    label: "Carbs",
    color: "var(--color-chart-2)",
  },
  fat: {
    label: "Fat",
    color: "var(--color-chart-3)",
  },
};

export function DailyMacroCompositionChart({ totalProtein, totalCarbs, totalFat, totalCalories }: { totalProtein: number, totalCarbs: number, totalFat: number, totalCalories: number }) {
  const data = [
    { name: "Protein", value: totalProtein * 4, grams: totalProtein, fill: "var(--color-chart-1)" },
    { name: "Carbs", value: totalCarbs * 4, grams: totalCarbs, fill: "var(--color-chart-2)" },
    { name: "Fat", value: totalFat * 9, grams: totalFat, fill: "var(--color-chart-3)" },
  ].filter(d => d.value > 0);

  if (data.length === 0) return null;

  return (
    <Card className="flex flex-col bg-card border border-border shadow-sm rounded-2xl overflow-hidden p-1">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-lg font-semibold tracking-tight text-foreground">Macro Split</CardTitle>
        <CardDescription className="text-sm text-muted-foreground">Calories breakdown by macronutrient</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              strokeWidth={5}
              stroke="var(--background)"
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {totalCalories.toFixed(0)}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground text-xs"
                        >
                          Calories
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function MealsBreakdownChart({ logs }: { logs: any[] }) {
  const chartData = useMemo(() => {
    // We want chronologically ordered logs to show accumulation over time
    const chronologicalLogs = [...logs].reverse();

    let cumProtein = 0;
    let cumCarbs = 0;
    let cumFat = 0;

    // Start with a 0 baseline
    const data = [{
      time: "Start of Day",
      protein: 0,
      carbs: 0,
      fat: 0,
    }];

    chronologicalLogs.forEach((log) => {
      cumProtein += log.totalProtein;
      cumCarbs += log.totalCarbs;
      cumFat += log.totalFat;

      data.push({
        time: format(new Date(log.createdAt), "h:mm a"),
        protein: parseFloat(cumProtein.toFixed(1)),
        carbs: parseFloat(cumCarbs.toFixed(1)),
        fat: parseFloat(cumFat.toFixed(1)),
      });
    });

    return data;
  }, [logs]);

  if (chartData.length <= 1) return null;

  return (
    <Card className="bg-card border border-border shadow-md rounded-2xl overflow-hidden mt-4">
      <CardHeader className="pb-6 border-b border-border/50">
        <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
          Cumulative Macros Timeline
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Track your macronutrient accumulation across the day
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-8 pb-4">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <LineChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="hsl(0, 0%, 20%)" strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              tick={{ fill: "hsl(0, 0%, 50%)", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "hsl(0, 0%, 50%)", fontSize: 11 }}
              tickFormatter={(value) => `${value}g`}
            />
            <ChartTooltip
              content={<ChartTooltipContent indicator="line" className="bg-popover border-border shadow-xl rounded-lg" />}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />

            <Line
              type="monotone"
              dataKey="protein"
              name="Protein"
              stroke="var(--color-chart-1)"
              strokeWidth={3}
              dot={{ fill: "var(--color-chart-1)", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="carbs"
              name="Carbs"
              stroke="var(--color-chart-2)"
              strokeWidth={3}
              dot={{ fill: "var(--color-chart-2)", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="fat"
              name="Fat"
              stroke="var(--color-chart-3)"
              strokeWidth={3}
              dot={{ fill: "var(--color-chart-3)", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
