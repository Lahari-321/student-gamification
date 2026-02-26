"use server";

import { signIn } from "@/auth";
import { logger } from "@/lib/logger";
import { AuthError } from "next-auth";
import { loginService } from "@/features/auth/services/login.service";
import { applyGamificationEvent } from "@/lib/gamification/applyGamificationEvent";
import { checkAndRewardStreakLogin3D } from "@/features/gamification/services/streak-checker";

type LoginState = {
  error: string;
};

export async function loginAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
  const schoolKeyword = formData.get("schoolKeyword")?.toString() ?? "";
  const userId = formData.get("userId")?.toString() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  if (!schoolKeyword || !userId || !password) {
    return { error: "All fields are required" };
  }

  try {
    // Authenticate to obtain user and school IDs, then apply gamification event
    const result = await loginService({ schoolKeyword, userId: Number(userId), password });
    if (!result.success) {
      // Let signIn handle failures consistently; rethrow to be caught below
      throw new Error(result.error || "Authentication failed");
    }

    try {
      await applyGamificationEvent({
        studentId: result.tokenPayload.userId,
        schoolId: result.tokenPayload.schoolId,
        activityType: "LOGIN",
      });

      // Check for 3-day streak bonus (non-blocking)
      await checkAndRewardStreakLogin3D(result.tokenPayload.userId, result.tokenPayload.schoolId);
    } catch (err) {
      logger.error({ err }, "Failed to apply gamification during login");
      // Do not block login on gamification errors
    }

    // Proceed with NextAuth signIn which will perform the actual session establishment and redirect
    await signIn("credentials", {
      schoolKeyword,
      userId,
      password,
      redirectTo: "/auth/redirect",
    });
    // In practice we never reach here on success because `signIn` triggers a redirect,
    // but this keeps TypeScript happy and provides a fallback.
    logger.info("Login successful without redirect (unexpected path)");
    return { error: "" };
  } catch (error) {
    // Let Next.js handle internal redirect errors without logging them as failures.
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error;
    }

    if (error instanceof AuthError) {
      logger.error(`Login failed: ${error.type} - ${error.message}`);
      if (error.type === "CredentialsSignin") {
        return { error: "Invalid school, user ID, or password" };
      }
      return { error: "Login failed. Please try again." };
    }
    logger.error(`Unexpected login error: ${error}`);
    throw error;
  }
}
