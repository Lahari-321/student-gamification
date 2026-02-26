"use client";

import React, { createContext, useContext, useState, useTransition, useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import type { GamificationActivityType } from "./types";

type GamificationState = {
    totalXp: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string | null;
};

type GamificationContextType = {
    state: GamificationState;
    trigger: (activityType: GamificationActivityType) => Promise<void>;
    isPending: boolean;
    refreshState: () => Promise<void>;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<GamificationState>({
        totalXp: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null,
    });
    const [isPending, startTransition] = useTransition();
    const pathname = usePathname();

    const refreshState = useCallback(async () => {
        try {
            const response = await fetch("/api/gamification/state");
            if (response.ok) {
                const data = await response.json();
                setState({
                    totalXp: data.total_xp,
                    currentStreak: data.current_streak,
                    longestStreak: data.longest_streak,
                    lastActiveDate: data.last_active_date,
                });
            }
        } catch (error) {
            console.error("Failed to fetch gamification state:", error);
        }
    }, []);

    useEffect(() => {
        refreshState();
    }, [refreshState, pathname]);

    const trigger = useCallback(async (activityType: GamificationActivityType) => {
        startTransition(async () => {
            try {
                const response = await fetch("/api/gamification/event", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ activityType }),
                });

                if (response.ok) {
                    const data = await response.json();
                    // Real-time update from response
                    setState({
                        totalXp: data.state.total_xp,
                        currentStreak: data.state.current_streak,
                        longestStreak: data.state.longest_streak,
                        lastActiveDate: data.state.last_active_date,
                    });
                } else {
                    console.error("Failed to trigger gamification event");
                }
            } catch (error) {
                console.error("Error triggering gamification event:", error);
            }
        });
    }, []);

    return (
        <GamificationContext.Provider value={{ state, trigger, isPending, refreshState }}>
            {children}
        </GamificationContext.Provider>
    );
}

export function useGamification() {
    const context = useContext(GamificationContext);
    if (context === undefined) {
        throw new Error("useGamification must be used within a GamificationProvider");
    }
    return context;
}
