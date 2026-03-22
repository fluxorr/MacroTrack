import { format } from "date-fns";

import { prisma } from "@/lib/prisma";
import { DashboardClient } from "@/components/dashboard-client";

function isValidDate(d: unknown) {
  return d instanceof Date && !isNaN(d.getTime());
}

export default async function Page(props: { searchParams: Promise<{ date?: string }> }) {
  const searchParams = await props.searchParams;
  const paramDate = searchParams.date ? new Date(searchParams.date) : new Date();

  const currentDate = isValidDate(paramDate) ? paramDate : new Date();
  const dateStr = format(currentDate, "yyyy-MM-dd");

  const startOfDay = new Date(currentDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(currentDate);
  endOfDay.setHours(23, 59, 59, 999);

  const [logs, favoriteMeals, workouts] = await Promise.all([
    prisma.logEntry.findMany({
      where: { date: { gte: startOfDay, lt: endOfDay } },
      include: { ingredients: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.favoriteMeal.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.workoutLog.findMany({
      where: { date: { gte: startOfDay, lt: endOfDay } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalCalories = logs.reduce((sum: number, log) => sum + log.totalCalories, 0);
  const totalProtein = logs.reduce((sum: number, log) => sum + log.totalProtein, 0);
  const totalCarbs = logs.reduce((sum: number, log) => sum + log.totalCarbs, 0);
  const totalFat = logs.reduce((sum: number, log) => sum + log.totalFat, 0);

  return (
    <DashboardClient
      dateStr={dateStr}
      currentDate={currentDate}
      logs={logs}
      totalCalories={totalCalories}
      totalProtein={totalProtein}
      totalCarbs={totalCarbs}
      totalFat={totalFat}
      favoriteMeals={favoriteMeals}
      workouts={workouts}
    />
  );
}
