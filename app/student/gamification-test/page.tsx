"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { useGamification } from "@/lib/gamification/gamification-context";
import { logger } from "@/lib/logger";
import { ArrowLeft, Play, Info, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";

type Rule = {
  activity_type: string;
  activity_displayname: string;
  xp_points: number;
};

export default function GamificationTestPage() {
  const { trigger, isPending } = useGamification();
  const [rules, setRules] = useState<Rule[]>([]);
  const [results, setResults] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/gamification/rules");
        const data = await res.json();
        if (data?.rules) setRules(data.rules as Rule[]);
      } catch (err) {
        logger.error({ err }, "Failed to load gamification rules");
      }
    })();
  }, []);

  const triggerRule = async (activityType: string) => {
    setLoading((s) => ({ ...s, [activityType]: true }));
    try {
      await trigger(activityType as any);
      setResults((r) => ({ ...r, [activityType]: `✅ Recorded Successfully` }));
    } catch (err) {
      setResults((r) => ({
        ...r,
        [activityType]: `❌ ${err instanceof Error ? err.message : "Error"}`,
      }));
    } finally {
      setLoading((s) => ({ ...s, [activityType]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8">
      <div className="max-w-5xl mx-auto">

        <Link href="/student" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Link>

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-lg">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Engine Debugger</h1>
              <p className="text-gray-500 font-medium">Manually trigger and verify gamification events.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <Card className="lg:col-span-2 border-none shadow-2xl shadow-gray-200/50 rounded-[32px] overflow-hidden bg-white">
            <CardHeader className="px-10 pt-10 pb-4 border-b border-gray-50">
              <CardTitle className="text-2xl font-black text-gray-900">Direct Injector</CardTitle>
              <CardDescription className="text-gray-500 font-medium font-mono text-xs">POST /api/gamification/event</CardDescription>
            </CardHeader>
            <CardContent className="px-10 py-8">
              {rules.length === 0 ? (
                <div className="p-12 text-center text-gray-400 font-medium italic bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                  Fetching rules from vault...
                </div>
              ) : (
                <div className="grid gap-4">
                  {rules.map((r) => (
                    <div
                      key={r.activity_type}
                      className="group flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-100 hover:border-blue-200 hover:bg-blue-50/20 transition-all duration-300"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                          <Play className="w-4 h-4 fill-current" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 leading-none mb-1">{r.activity_displayname}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{r.activity_type}</span>
                            <span className="h-1 w-1 rounded-full bg-gray-300" />
                            <span className={`text-[10px] font-black uppercase ${r.xp_points > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              {r.xp_points > 0 ? `+${r.xp_points}` : r.xp_points} XP
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {results[r.activity_type] && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${results[r.activity_type].startsWith('✅') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {results[r.activity_type]}
                          </span>
                        )}
                        <Button
                          size="sm"
                          onClick={() => triggerRule(r.activity_type)}
                          disabled={loading[r.activity_type] || isPending}
                          className="rounded-xl font-bold bg-black text-white hover:bg-gray-800 shadow-md transition-all active:scale-95"
                        >
                          {loading[r.activity_type] ? "..." : "Trigger"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-2xl shadow-indigo-100 rounded-[32px] bg-indigo-600 text-white overflow-hidden p-8">
              <div className="flex flex-col h-full">
                <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-6">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black mb-4 tracking-tight">System Info</h3>
                <div className="space-y-4 text-sm font-medium text-indigo-100 italic leading-relaxed">
                  <p>Triggering an event here will update the <code>student_gamification_state</code> table via the <code>apply_xp_event</code> SQL function.</p>
                  <p>Backend jobs handle scheduled events like <code>LOGIN_MISSED</code>.</p>
                </div>
              </div>
            </Card>

            <Card className="border-none shadow-xl shadow-gray-200/50 rounded-[32px] bg-white p-8">
              <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                Live Stats
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Active Rules</div>
                  <div className="text-2xl font-black text-gray-900">{rules.length}</div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Engine Status</div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-bold text-gray-600">Operational</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
