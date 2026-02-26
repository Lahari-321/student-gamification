import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

import type { GamificationActivityType } from "./types";

export type StudentGamificationStateDto = {
  student_id: number;
  school_id: number;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: Date | null;
};

export async function applyGamificationEvent(params: {
  studentId: number;
  schoolId: number;
  activityType: GamificationActivityType;
  eventDate?: Date;
}): Promise<StudentGamificationStateDto> {
  const { studentId, schoolId, activityType, eventDate } = params;

  // Ensure the date is passed as YYYY-MM-DD to the SQL function
  const eventDateString = (eventDate ?? new Date()).toISOString().slice(0, 10);

  logger.debug({ studentId, schoolId, activityType, eventDate: eventDateString }, "applyGamificationEvent: input");

  try {
    const [state] = await prisma.$queryRaw<StudentGamificationStateDto[]>`
      SELECT student_id, school_id, total_xp, current_streak, longest_streak, last_active_date
      FROM apply_xp_event(
        ${studentId}::int,
        ${schoolId}::int,
        ${activityType}::text,
        ${eventDateString}::date
      )
    `;

    if (!state) {
      throw new Error("Failed to apply gamification event: no state returned");
    }

    logger.debug({ state }, "applyGamificationEvent: result");

    return state;
  } catch (err) {
    logger.error({ err, studentId, schoolId, activityType, eventDate: eventDateString }, "applyGamificationEvent failed");
    throw err;
  }
}

