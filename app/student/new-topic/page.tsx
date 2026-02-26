"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { useGamification } from "@/lib/gamification/gamification-context";
import { BrainCircuit, CheckCircle, ArrowLeft, Zap, Sparkles } from "lucide-react";
import Link from "next/link";

export default function NewTopicPage() {
  const { trigger, isPending } = useGamification();
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleTrigger = async () => {
    setStatus(null);
    try {
      await trigger("NEW_TOPIC_COMPLETE");
      setStatus({ type: 'success', message: "New knowledge unlocked! +3 XP added." });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : "Failed to record topic" });
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <Link href="/student" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Link>

        <Card className="border-none shadow-2xl shadow-gray-200/50 rounded-[40px] overflow-hidden bg-white">
          <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center relative">
            <div className="absolute top-4 right-4 h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/10">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div className="h-20 w-20 rounded-3xl bg-white flex items-center justify-center shadow-xl translate-y-12">
              <BrainCircuit className="w-10 h-10 text-emerald-600" />
            </div>
          </div>

          <CardContent className="pt-20 px-12 pb-16 text-center">
            <h1 className="text-4xl font-black text-gray-900 mb-2">New Concept</h1>
            <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">
              Ready to expand your horizons? Completing a new topic earns you <span className="text-emerald-600 font-bold">3 XP points</span>.
            </p>

            <div className="bg-emerald-50/50 rounded-3xl p-8 border border-emerald-50 mb-10 inline-block w-full text-left">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 flex-shrink-0 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900">Knowledge Expansion</h4>
                  <p className="text-xs text-emerald-700/70 font-medium italic">"The more you learn, the more you earn."</p>
                </div>
              </div>
            </div>

            <Button
              onClick={handleTrigger}
              disabled={isPending}
              className="w-full h-16 rounded-2xl bg-black text-white hover:bg-gray-800 text-lg font-bold shadow-xl shadow-gray-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {isPending ? (
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating Level...
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  Finish Topic <Sparkles className="w-5 h-5 text-yellow-400" />
                </span>
              )}
            </Button>

            {status && (
              <div className={`mt-8 p-6 rounded-3xl animate-in zoom-in-95 duration-300 ${status.type === 'success' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' : 'bg-red-50 border border-red-100 text-red-700'}`}>
                <div className="flex items-center gap-3 justify-center mb-1">
                  {status.type === 'success' ? <CheckCircle className="w-5 h-5" /> : null}
                  <span className="font-black">{status.type === 'success' ? 'Fantastic!' : 'Error'}</span>
                </div>
                <p className="text-sm font-medium">{status.message}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
