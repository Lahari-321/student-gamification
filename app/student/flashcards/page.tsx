"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { useGamification } from "@/lib/gamification/gamification-context";
import { Layers, CheckCircle, ArrowLeft, Star, GalleryHorizontal } from "lucide-react";
import Link from "next/link";

export default function FlashcardsPage() {
  const { trigger, isPending } = useGamification();
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleTrigger = async () => {
    setStatus(null);
    try {
      await trigger("DID_FLASHCARDS");
      setStatus({ type: 'success', message: "Stellar performance! +8 XP earned." });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : "Failed to save session" });
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <Link href="/student" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Link>

        <Card className="border-none shadow-2xl shadow-gray-200/50 rounded-[40px] overflow-hidden bg-white">
          <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center relative">
            <div className="absolute top-4 right-4 h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/10">
              <GalleryHorizontal className="w-6 h-6 text-white" />
            </div>
            <div className="h-20 w-20 rounded-3xl bg-white flex items-center justify-center shadow-xl translate-y-12">
              <Layers className="w-10 h-10 text-indigo-600" />
            </div>
          </div>

          <CardContent className="pt-20 px-12 pb-16 text-center">
            <h1 className="text-4xl font-black text-gray-900 mb-2">Memory Deck</h1>
            <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">
              Finish your card deck to boost your memory and earn <span className="text-indigo-600 font-bold">8 XP points</span>.
            </p>

            <div className="flex justify-center gap-4 mb-10">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-16 w-12 rounded-xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center transform ${i === 2 ? '-rotate-6 scale-110' : i === 1 ? '-rotate-12' : 'rotate-6'} -mx-2 shadow-sm`}>
                  <div className="h-6 w-8 bg-indigo-200 rounded-sm opacity-50" />
                </div>
              ))}
            </div>

            <Button
              onClick={handleTrigger}
              disabled={isPending}
              className="w-full h-16 rounded-2xl bg-black text-white hover:bg-gray-800 text-lg font-bold shadow-xl shadow-gray-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {isPending ? (
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Syncing Progress...
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  Finish Deck <Star className="w-5 h-5 fill-indigo-400 text-indigo-400" />
                </span>
              )}
            </Button>

            {status && (
              <div className={`mt-8 p-6 rounded-3xl animate-in zoom-in-95 duration-300 ${status.type === 'success' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' : 'bg-red-50 border border-red-100 text-red-700'}`}>
                <div className="flex items-center gap-3 justify-center mb-1">
                  {status.type === 'success' ? <CheckCircle className="w-5 h-5" /> : null}
                  <span className="font-black text-base">{status.type === 'success' ? 'Brilliant!' : 'Error'}</span>
                </div>
                <p className="text-sm font-bold opacity-80">{status.message}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
