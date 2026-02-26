"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGamification } from "@/lib/gamification/gamification-context";
import {
  Trophy,
  Flame,
  History,
  Target,
  BookOpen,
  Layers,
  BrainCircuit,
  ArrowRight,
  TrendingUp,
  Award
} from "lucide-react";

export default function StudentPage() {
  const { state: gamificationState } = useGamification();

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <div className="max-w-7xl mx-auto px-6 pt-8">

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-widest rounded-full">
                Student Elite
              </span>
            </div>
            <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
              Your Progress
            </h1>
            <p className="text-gray-500 font-medium text-lg">
              Level up your skills and climb the leaderboard.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white p-2 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
            <div className="flex flex-col items-center justify-center h-20 w-28 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200">
              <span className="text-[10px] font-bold uppercase opacity-80 mb-1">Rank</span>
              <span className="text-2xl font-black">#12</span>
            </div>
            <div className="flex flex-col items-center justify-center h-20 w-28 bg-orange-500 rounded-2xl text-white shadow-lg shadow-orange-200">
              <span className="text-[10px] font-bold uppercase opacity-80 mb-1">Weekly</span>
              <span className="text-2xl font-black">+42</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Total Wealth", value: `${gamificationState.totalXp} XP`, icon: Trophy, color: "blue", sub: "Lifetime Earnings" },
            { label: "Active Streak", value: `${gamificationState.currentStreak} 🔥`, icon: Flame, color: "orange", sub: "Keep it up!" },
            { label: "Best Streak", value: `${gamificationState.longestStreak}`, icon: Target, color: "emerald", sub: "All-time record" },
            { label: "Last Session", value: gamificationState.lastActiveDate ? new Date(gamificationState.lastActiveDate).toLocaleDateString() : 'Today', icon: History, color: "indigo", sub: "Your last activity" },
          ].map((stat, i) => (
            <Card key={i} className="group relative overflow-hidden border-none shadow-xl shadow-gray-200/40 hover:scale-[1.02] transition-all duration-300">
              <div className={`absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity`}>
                <stat.icon className="w-24 h-24" />
              </div>
              <CardContent className="pt-8 pb-6 px-6">
                <div className={`h-10 w-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-4 transition-transform group-hover:rotate-12`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-gray-900 mb-1 leading-none">{stat.value}</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{stat.label}</span>
                  <div className="h-0.5 w-8 bg-gray-100 group-hover:w-full transition-all duration-500 mb-2" />
                  <span className="text-[10px] font-medium text-gray-400">{stat.sub}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">

          <Card className="lg:col-span-2 border-none shadow-2xl shadow-gray-200/50 rounded-3xl overflow-hidden bg-white">
            <CardHeader className="pt-10 px-10 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl font-black text-gray-900 mb-2">Daily Quests</CardTitle>
                  <CardDescription className="text-gray-500 font-medium">Complete these to earn bonus multipliers and XP.</CardDescription>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
                  <Award className="w-8 h-8 text-indigo-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-10 pb-10">
              <div className="grid gap-4 mt-4">
                {[
                  { title: "Smart Revision", desc: "Revise 3 topics to earn bonus XP", icon: BookOpen, color: "blue", link: "/student/revision", reward: "+5 XP" },
                  { title: "Master Flashcards", desc: "Complete one full deck", icon: Layers, color: "indigo", link: "/student/flashcards", reward: "+8 XP" },
                  { title: "New Horizons", desc: "Finish a new topic today", icon: BrainCircuit, color: "emerald", link: "/student/new-topic", reward: "+3 XP" }
                ].map((item, i) => (
                  <Link href={item.link} key={i}>
                    <div className="group flex items-center justify-between p-5 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50 transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-xl bg-${item.color}-100 flex items-center justify-center transition-transform group-hover:scale-110`}>
                          <item.icon className={`w-6 h-6 text-${item.color}-600`} />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{item.title}</h4>
                          <p className="text-xs text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black text-gray-900 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">{item.reward}</span>
                        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6">
            <Card className="border-none shadow-2xl shadow-blue-200/50 rounded-3xl bg-blue-600 text-white overflow-hidden relative">
              <div className="absolute -top-10 -right-10 opacity-20 rotate-12">
                <TrendingUp className="w-48 h-48" />
              </div>
              <CardContent className="pt-10 px-8 pb-10 flex flex-col items-center text-center relative z-10">
                <div className="h-20 w-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center mb-6 ring-4 ring-white/10">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-black mb-2">Practice Session</h3>
                <p className="text-blue-100 text-sm mb-8 font-medium">Test your knowledge with MCQs and earn points for every correct answer.</p>
                <Button asChild className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-6 rounded-2xl shadow-lg border-none">
                  <Link href="/editor" className="flex items-center gap-2">
                    Start Practicing <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl shadow-gray-200/30 rounded-3xl bg-white">
              <CardContent className="pt-8 px-8 pb-8">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-black text-gray-900">Leaderboard</h4>
                  <Link href="/student/gamification-test" className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline">View All</Link>
                </div>
                <div className="space-y-4">
                  {[
                    { name: "Anita S.", xp: "2,450", color: "yellow" },
                    { name: "Suresh P.", xp: "2,120", color: "gray" },
                    { name: "You", xp: gamificationState.totalXp.toLocaleString(), color: "blue", active: true }
                  ].map((user, i) => (
                    <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${user.active ? 'bg-blue-50 border border-blue-100' : ''}`}>
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg bg-${user.color}-100 flex items-center justify-center text-[10px] font-black text-${user.color}-700`}>
                          {i + 1}
                        </div>
                        <span className={`text-sm font-bold ${user.active ? 'text-blue-700' : 'text-gray-900'}`}>{user.name}</span>
                      </div>
                      <span className={`text-xs font-black ${user.active ? 'text-blue-600' : 'text-gray-400'}`}>{user.xp} XP</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}
