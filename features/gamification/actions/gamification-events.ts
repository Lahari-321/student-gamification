"use server";

import { triggerActivityAction } from "./trigger-activity.action";

/**
 * Trigger REVISION_COMPLETE event when student finishes a revision session.
 */
export async function recordRevisionComplete() {
  return triggerActivityAction("REVISION_COMPLETE");
}

/**
 * Trigger NEW_TOPIC_COMPLETE event when student completes a new topic.
 */
export async function recordNewTopicComplete() {
  return triggerActivityAction("NEW_TOPIC_COMPLETE");
}

/**
 * Trigger DID_FLASHCARDS event when student completes a flashcards session.
 */
export async function recordDidFlashcards() {
  return triggerActivityAction("DID_FLASHCARDS");
}

/**
 * Trigger STREAK_LOGIN_3D event when student achieves a 3-day login streak.
 * (Could be called from a scheduled job or from a check after login.)
 */
export async function recordStreakLogin3D() {
  return triggerActivityAction("STREAK_LOGIN_3D");
}

/**
 * Trigger LOGIN_MISSED_7DAYS event when student has missed 7 days of login.
 * (Should be called from a scheduled job, e.g., daily cron.)
 */
export async function recordLoginMissed7Days() {
  return triggerActivityAction("LOGIN_MISSED_7DAYS");
}
