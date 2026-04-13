"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

interface UpdateSettingsData {
  displayName?: string;
  email?: string | null;
  githubUsername?: string | null;
  avatarUrl?: string | null;
  preferredFocus?: string | null;
  targetCertPath?: string | null;
  weeklyGoalHours?: number;
  reminderEnabled?: boolean;
  reminderFrequency?: string;
  theme?: string;
}

export async function getSettings() {
  try {
    const existing = await db.userSettings.findFirst();
    if (existing) return existing;

    return await db.userSettings.create({ data: {} });
  } catch (error) {
    throw new Error(
      `Failed to fetch settings: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function updateSettings(data: UpdateSettingsData) {
  try {
    const settings = await getSettings();

    const updated = await db.userSettings.update({
      where: { id: settings.id },
      data,
    });

    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return updated;
  } catch (error) {
    throw new Error(
      `Failed to update settings: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
