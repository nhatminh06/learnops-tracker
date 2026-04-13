"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export interface DashboardStats {
  totalSkills: number;
  activeSkills: number;
  completedSkills: number;
  totalCourses: number;
  activeCourses: number;
  completedCourses: number;
  totalCerts: number;
  activeCerts: number;
  passedCerts: number;
  totalProjects: number;
  completedProjects: number;
  activeProjects: number;
  overallProgress: number;
}

interface LogActivityData {
  type: string;
  entityType?: string;
  entityId?: string;
  entityName?: string;
  description?: string;
  hoursSpent?: number;
  date?: string | Date;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [
      totalSkills,
      activeSkills,
      completedSkills,
      totalCourses,
      activeCourses,
      completedCourses,
      totalCerts,
      activeCerts,
      passedCerts,
      totalProjects,
      completedProjects,
      activeProjects,
    ] = await Promise.all([
      db.skill.count(),
      db.skill.count({ where: { status: "in_progress" } }),
      db.skill.count({ where: { status: "completed" } }),
      db.course.count(),
      db.course.count({ where: { status: "in_progress" } }),
      db.course.count({ where: { status: "completed" } }),
      db.certification.count(),
      db.certification.count({
        where: { status: { in: ["studying", "scheduled"] } },
      }),
      db.certification.count({ where: { status: "passed" } }),
      db.project.count(),
      db.project.count({ where: { status: "completed" } }),
      db.project.count({ where: { status: "in_progress" } }),
    ]);

    const totalItems = totalSkills + totalCourses + totalCerts + totalProjects;
    const completedItems =
      completedSkills + completedCourses + passedCerts + completedProjects;
    const overallProgress =
      totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    return {
      totalSkills,
      activeSkills,
      completedSkills,
      totalCourses,
      activeCourses,
      completedCourses,
      totalCerts,
      activeCerts,
      passedCerts,
      totalProjects,
      completedProjects,
      activeProjects,
      overallProgress,
    };
  } catch (error) {
    throw new Error(
      `Failed to fetch dashboard stats: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getRecentActivity(limit = 10) {
  try {
    return await db.activityLog.findMany({
      orderBy: { date: "desc" },
      take: limit,
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch recent activity: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getUpcomingDeadlines() {
  try {
    const now = new Date();
    const sixtyDaysFromNow = new Date();
    sixtyDaysFromNow.setDate(now.getDate() + 60);

    const [certs, courses] = await Promise.all([
      db.certification.findMany({
        where: {
          targetDate: { gte: now, lte: sixtyDaysFromNow },
          status: { not: "passed" },
        },
        orderBy: { targetDate: "asc" },
      }),
      db.course.findMany({
        where: {
          targetDate: { gte: now, lte: sixtyDaysFromNow },
          status: { not: "completed" },
        },
        orderBy: { targetDate: "asc" },
      }),
    ]);

    return { certifications: certs, courses };
  } catch (error) {
    throw new Error(
      `Failed to fetch upcoming deadlines: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function logActivity(data: LogActivityData) {
  try {
    const { date, ...rest } = data;

    const entry = await db.activityLog.create({
      data: {
        ...rest,
        date: date ? new Date(date) : new Date(),
      },
    });

    revalidatePath("/dashboard");
    return entry;
  } catch (error) {
    throw new Error(
      `Failed to log activity: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
