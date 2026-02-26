import { NextResponse } from "next/server";

import { getAuthUser } from "@/lib/auth/auth";
import { applyGamificationEvent } from "@/lib/gamification/applyGamificationEvent";
import {
  GAMIFICATION_ACTIVITY_TYPES,
  type GamificationActivityType,
} from "@/lib/gamification/types";

export async function POST(request: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const activityType =
    typeof (body as { activityType?: unknown }).activityType === "string"
      ? ((body as { activityType: string }).activityType as GamificationActivityType)
      : null;

  if (!activityType || !GAMIFICATION_ACTIVITY_TYPES.includes(activityType)) {
    return NextResponse.json({ error: "Invalid activity type" }, { status: 400 });
  }

  try {
    const state = await applyGamificationEvent({
      studentId: authUser.userId,
      schoolId: authUser.schoolId,
      activityType,
    });

    return NextResponse.json({ activityType, state }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to apply gamification event" },
      { status: 500 },
    );
  }
}

