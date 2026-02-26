"use client";

import { NodeViewWrapper } from "@tiptap/react";
import { useState, useId, useTransition } from "react";
import { Pencil } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { McqDialog } from "./McqDialog";
import { MathContentRenderer } from "./MathContentRenderer";
import { useGamification } from "@/lib/gamification/gamification-context";
import { logger } from "@/lib/logger";

type McqAttrs = {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

interface McqNodeViewProps {
  node: { attrs: McqAttrs };
  updateAttributes: (attrs: Partial<McqAttrs>) => void;
  editor: { isEditable: boolean };
}

export const McqNodeView = ({ node, updateAttributes, editor }: McqNodeViewProps) => {
  const attrs = node.attrs;
  const question = attrs.question ?? "";
  const options = Array.isArray(attrs.options) ? attrs.options : ["", "", "", ""];
  const correctAnswer = Number(attrs.correctAnswer) || 0;
  const explanation = attrs.explanation ?? "";
  const isEditable = editor.isEditable;
  const id = useId();

  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { trigger, isPending } = useGamification();

  const handleSubmitAnswer = async () => {
    setSubmitted(true);

    // Determine if answer is correct
    const isCorrect = String(correctAnswer) === selected;
    const activityType = isCorrect ? "ANSWER_CORRECT" : "ANSWER_WRONG";

    try {
      await trigger(activityType);
    } catch (err) {
      logger.error({ err }, `Error triggering ${activityType}`);
    }
  };

  return (
    <NodeViewWrapper className="mcq-node-view my-8">
      <McqDialog
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        initialData={{
          question,
          options,
          correctAnswer,
          explanation,
        }}
        onSubmit={(data) => updateAttributes(data)}
      />

      <Card className="group border-none shadow-xl shadow-gray-200/50 rounded-3xl overflow-hidden bg-white transition-all hover:shadow-2xl hover:shadow-gray-300/50 border-t-4 border-t-blue-500">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 px-8 pt-8 pb-4 bg-gradient-to-b from-gray-50/50 to-transparent">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
                Practice MCQ
              </span>
              <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
                +1 XP
              </span>
            </div>
            <div className="font-bold text-xl text-gray-900 leading-tight">
              <MathContentRenderer html={question} />
            </div>
          </div>
          {isEditable && (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-colors"
              onClick={() => setIsEditModalOpen(true)}
              title="Edit MCQ"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-6 px-10 pt-6 pb-10">
          <RadioGroup
            disabled={submitted || isPending}
            onValueChange={(val) => setSelected(val)}
            value={selected || undefined}
            className="grid gap-3"
          >
            {options.map((opt: string, i: number) => {
              const isSelected = selected === String(i);
              const isCorrect = String(correctAnswer) === String(i);

              let variantClasses = "bg-gray-50 border-gray-100 text-gray-700";
              if (isSelected) variantClasses = "bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-100";
              if (submitted) {
                if (isCorrect) variantClasses = "bg-emerald-50 border-emerald-200 text-emerald-700 ring-2 ring-emerald-100";
                else if (isSelected) variantClasses = "bg-red-50 border-red-200 text-red-700 ring-2 ring-red-100";
              }

              return (
                <div
                  key={i}
                  className={`relative flex items-center p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:shadow-md ${variantClasses}`}
                  onClick={() => !submitted && !isPending && setSelected(String(i))}
                >
                  <div className="flex items-center gap-4 w-full">
                    <RadioGroupItem
                      value={String(i)}
                      id={`option-${i}-${id}`}
                      className="border-gray-300 text-blue-600"
                    />
                    <label
                      htmlFor={`option-${i}-${id}`}
                      className="text-sm font-bold leading-none cursor-pointer w-full"
                    >
                      <MathContentRenderer html={opt} />
                    </label>
                  </div>
                </div>
              );
            })}
          </RadioGroup>

          {/* SUBMIT BUTTON */}
          {!submitted && (
            <Button
              className="w-full h-12 rounded-2xl bg-black text-white hover:bg-gray-800 font-bold transition-all disabled:opacity-50 mt-4 shadow-lg shadow-gray-200"
              onClick={handleSubmitAnswer}
              disabled={selected === null || isPending}
            >
              {isPending ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Recording...
                </div>
              ) : (
                "Submit Answer"
              )}
            </Button>
          )}

          {/* RESULT */}
          {submitted && (
            <div className="space-y-4 mt-6 p-6 rounded-3xl bg-gray-50 border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${String(correctAnswer) === selected ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                    {String(correctAnswer) === selected ? "🎉" : "❌"}
                  </div>
                  <div>
                    <h4 className={`text-sm font-black ${String(correctAnswer) === selected ? 'text-emerald-700' : 'text-red-700'}`}>
                      {String(correctAnswer) === selected ? "Correct! Well Done!" : "Oops! Not quite right."}
                    </h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {String(correctAnswer) === selected ? "+1 XP Gained" : "Keep Learning!"}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSubmitted(false);
                    setSelected(null);
                  }}
                  className="rounded-xl font-bold bg-white text-gray-600 border-gray-100 hover:bg-gray-50"
                >
                  Try Again
                </Button>
              </div>

              <div className="h-px bg-gray-100 w-full" />

              <div className="space-y-2">
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Explanation</div>
                <div className="text-sm font-medium text-gray-700 leading-relaxed bg-white/50 p-4 rounded-xl border border-gray-100/50">
                  <MathContentRenderer html={explanation} />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Visual background element */}
      <style jsx>{`
        .mcq-node-view::before {
          content: '';
          position: absolute;
          top: -10px;
          left: -10px;
          right: -10px;
          bottom: -10px;
          background: radial-gradient(circle at top right, rgba(59, 130, 246, 0.05), transparent 40%);
          pointer-events: none;
          z-index: -1;
        }
      `}</style>
    </NodeViewWrapper>
  );
};

