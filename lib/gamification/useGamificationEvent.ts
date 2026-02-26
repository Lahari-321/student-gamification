"use client";

import { useCallback, useTransition } from "react";

import type { GamificationActivityType } from "./types";

type GamificationApiResponse = {
  activityType: GamificationActivityType;
  state: {
    total_xp: number;
    current_streak: number;
    longest_streak: number;
  };
};

export function useGamificationEvent(options?: {
  onSuccess?: (data: {
    activityType: GamificationActivityType;
    totalXp: number;
    currentStreak: number;
    longestStreak: number;
  }) => void;
  onError?: (error: Error) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const triggerEvent = useCallback(
    (activityType: GamificationActivityType) => {
      startTransition(async () => {
        try {
          const response = await fetch("/api/gamification/event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ activityType }),
          });

          if (!response.ok) {
            const data = (await response.json().catch(() => null)) as { error?: string } | null;
            throw new Error(data?.error || "Failed to apply gamification event");
          }

          const data = (await response.json()) as GamificationApiResponse;
          options?.onSuccess?.({
            activityType: data.activityType,
            totalXp: data.state.total_xp,
            currentStreak: data.state.current_streak,
            longestStreak: data.state.longest_streak,
          });
        } catch (error) {
          options?.onError?.(error as Error);
        }
      });
    },
    [options],
  );

  return { triggerEvent, isPending };
}

