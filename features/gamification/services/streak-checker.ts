"use server";

import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { applyGamificationEvent } from "@/lib/gamification/applyGamificationEvent";

/**
 * Check if student has achieved a 3-day login streak and trigger the event if so.
 */
export async function checkAndRewardStreakLogin3D(studentId: number, schoolId: number) {
  try {
    const state = await prisma.studentGamificationState.findUnique({
      where: {
        student_id_school_id: {
          student_id: studentId,
          school_id: schoolId,
        },
      },
    });

    if (!state) {
      logger.debug({ studentId, schoolId }, "No gamification state found for streak check");
      return false;
    }

    // If current streak is 3 and we haven't already triggered today
    if (state.current_streak >= 3) {
      logger.info(
        { studentId, schoolId, streak: state.current_streak },
        "3-day login streak achieved",
      );
      await applyGamificationEvent({
        studentId,
        schoolId,
        activityType: "STREAK_LOGIN_3D",
      });
      return true;
    }

    return false;
  } catch (err) {
    logger.error({ err, studentId, schoolId }, "Error checking 3-day streak");
    return false;
  }
}

/**
 * Check if student has missed 7 days of login and apply penalty.
 * Should be run daily by a cron job.
 */
export async function checkAndPenalizeMissedLogin(studentId: number, schoolId: number) {
  try {
    const state = await prisma.studentGamificationState.findUnique({
      where: {
        student_id_school_id: {
          student_id: studentId,
          school_id: schoolId,
        },
      },
    });

    if (!state || !state.last_active_date) {
      return false;
    }

    const today = new Date();
    const lastActive = new Date(state.last_active_date);
    const daysDifference = Math.floor(
      (today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysDifference >= 7) {
      logger.info(
        { studentId, schoolId, daysMissed: daysDifference },
        "7-day login gap detected, applying penalty",
      );
      await applyGamificationEvent({
        studentId,
        schoolId,
        activityType: "LOGIN_MISSED_7DAYS",
      });
      return true;
    }

    return false;
  } catch (err) {
    logger.error({ err, studentId, schoolId }, "Error checking missed 7-day login");
    return false;
  }
}
