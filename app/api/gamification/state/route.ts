import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const authUser = await getAuthUser();
    if (!authUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const state = await prisma.studentGamificationState.findUnique({
            where: {
                student_id_school_id: {
                    student_id: authUser.userId,
                    school_id: authUser.schoolId,
                },
            },
        });

        if (!state) {
            // Return a default state if none exists yet
            return NextResponse.json({
                total_xp: 0,
                current_streak: 0,
                longest_streak: 0,
                last_active_date: null,
            });
        }

        return NextResponse.json(state);
    } catch (error) {
        console.error("Failed to fetch gamification state:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
