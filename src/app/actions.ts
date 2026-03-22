"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addLogEntry(inputJson: string, dateStr: string) {
  try {
    const data = JSON.parse(inputJson);

    // Parse the data format from the prompt
    // { "ingredients": [...], "total": { ... } }

    // Date parsing - use given date string or now
    const logDate = dateStr ? new Date(dateStr) : new Date();

    const newLog = await prisma.logEntry.create({
      data: {
        date: logDate,
        totalCalories: data.total.calories,
        totalProtein: data.total.protein_g,
        totalCarbs: data.total.carbs_g,
        totalFat: data.total.fat_g,
        ingredients: {
          create: data.ingredients.map((ing: any) => ({
            name: ing.name,
            quantity_g: ing.quantity_g,
            calories: ing.calories,
            protein_g: ing.protein_g,
            carbs_g: ing.carbs_g,
            fat_g: ing.fat_g,
          })),
        },
      },
    });

    revalidatePath("/");
    return { success: true, log: newLog };
  } catch (error: any) {
    console.error("Failed to parse or save log:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteLogEntry(id: string) {
  try {
    await prisma.logEntry.delete({
      where: { id },
    });
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete log:", error);
    return { success: false, error: error.message };
  }
}

export async function getLogsByDay(dateStart: Date, dateEnd: Date) {
  return await prisma.logEntry.findMany({
    where: {
      date: {
        gte: dateStart,
        lt: dateEnd,
      },
    },
    include: {
      ingredients: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getWeeklyStats(dateStr: string) {
  // get last 7 days from the provided date
  const end = new Date(dateStr);
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);
  start.setDate(end.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  const logs = await prisma.logEntry.findMany({
    where: {
      date: {
        gte: start,
        lte: end,
      },
    },
    select: {
      date: true,
      totalCalories: true,
      totalProtein: true,
      totalCarbs: true,
      totalFat: true,
    },
  });

  return logs;
}

export async function addFavoriteMeal(name: string, payload: string, calories: number) {
  try {
    const favorite = await prisma.favoriteMeal.create({
      data: {
        name,
        jsonPayload: payload,
        calories,
      },
    });
    revalidatePath("/");
    return { success: true, favorite };
  } catch (error: any) {
    console.error("Failed to add favorite meal:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteFavoriteMeal(id: string) {
  try {
    await prisma.favoriteMeal.delete({
      where: { id },
    });
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete favorite meal:", error);
    return { success: false, error: error.message };
  }
}

export async function addWorkoutLog(inputJson: string, dateStr: string) {
  try {
    const data = JSON.parse(inputJson);
    const activity = data.activity ?? data;
    const logDate = dateStr ? new Date(dateStr) : new Date();

    const workout = await prisma.workoutLog.create({
      data: {
        date: logDate,
        name: activity.name,
        type: activity.type,
        duration_min: Number(activity.duration_min),
        distance_km: activity.distance_km != null ? Number(activity.distance_km) : null,
        steps: activity.steps != null ? Number(activity.steps) : null,
        intensity: activity.intensity ?? null,
        calories_burned: Number(activity.calories_burned),
      },
    });

    revalidatePath("/");
    return { success: true, workout };
  } catch (error: any) {
    console.error("Failed to parse or save workout:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteWorkoutLog(id: string) {
  try {
    await prisma.workoutLog.delete({ where: { id } });
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete workout:", error);
    return { success: false, error: error.message };
  }
}
