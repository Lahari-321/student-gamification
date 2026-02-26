import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rules = await prisma.xpRule.findMany({
      select: {
        activity_type: true,
        activity_displayname: true,
        xp_points: true,
      },
      orderBy: { activity_displayname: "asc" },
    });

    return NextResponse.json({ rules });
  } catch (err) {
    return NextResponse.json({ error: "Failed to load gamification rules" }, { status: 500 });
  }
}
