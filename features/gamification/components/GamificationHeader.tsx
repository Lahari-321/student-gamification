"use client";

import { useGamification } from "@/lib/gamification/gamification-context";
import { Card } from "@/components/ui/card";
import { Flame, Trophy } from "lucide-react";
import Link from "next/link";

export function GamificationHeader() {
    const { state } = useGamification();

    return (
        <div className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
                <Link href="/student" className="font-bold text-xl text-gray-900 hover:opacity-80 transition">
                    PrepDha <span className="text-blue-600">Gamify</span>
                </Link>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">
                        <Flame className="w-4 h-4 text-orange-600 fill-orange-600" />
                        <span className="text-sm font-bold text-orange-700">{state.currentStreak}</span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                        <Trophy className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-bold text-blue-700">{state.totalXp} XP</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
