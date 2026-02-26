"use server";

import { getAuthUser } from "@/lib/auth/auth";
import { applyGamificationEvent } from "@/lib/gamification/applyGamificationEvent";
import type { GamificationActivityType } from "@/lib/gamification/types";
import { logger } from "@/lib/logger";

export type TriggerActivityResult =
  | { success: true; message: string }
  | { success: false; error: string };

/**
 * Server action to trigger a gamification activity event for the authenticated user.
 * Called when a student completes an activity (answer, revision, flashcards, etc.).
 */
export async function triggerActivityAction(
  activityType: GamificationActivityType,
): Promise<TriggerActivityResult> {
  const authUser = await getAuthUser();
  if (!authUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const state = await applyGamificationEvent({
      studentId: authUser.userId,
      schoolId: authUser.schoolId,
      activityType,
    });

    logger.info(
      { activityType, totalXp: state.total_xp, userId: authUser.userId },
      "Gamification activity triggered",
    );

    return {
      success: true,
      message: `Activity ${activityType} recorded. Total XP: ${state.total_xp}`,
    };
  } catch (err) {
    logger.error(
      { err, activityType, userId: authUser.userId },
      "Failed to trigger gamification activity",
    );
    return {
      success: false,
      error: `Failed to record activity: ${err instanceof Error ? err.message : "Unknown error"}`,
    };
  }
}
