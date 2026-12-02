"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  Sparkles,
  Tag,
  XCircle,
} from "lucide-react";
import {
  AttemptRecord,
  Checkpoint,
  ConfidenceLevel,
  ErrorTag,
} from "@/types/lecture";

interface QuizPanelProps {
  checkpoint: Checkpoint;
  attempts: Record<string, AttemptRecord>;
  onRecordAttempt: (attempt: AttemptRecord) => void;
  onUpdateErrorTag: (questionId: string, tag: ErrorTag) => void;
  onJumpToTimestamp: (sec: number) => void;
  onAdvanceNext?: () => void;
}

const CONFIDENCE_OPTIONS: {
  id: ConfidenceLevel;
  label: string;
  sub: string;
}[] = [
  { id: "guessing", label: "Guessing", sub: "Wild tukka" },
  { id: "unsure", label: "Unsure", sub: "50-50 feel" },
  { id: "confident", label: "Confident", sub: "Pakka sure" },
];

const ERROR_TAGS: ErrorTag[] = [
  "Formula Forgotten",
  "Sign / Unit Trap",
  "Concept Misunderstood",
  "Time / Calculation Slip",
];

export function QuizPanel({
  checkpoint,
  attempts,
  onRecordAttempt,
  onUpdateErrorTag,
  onJumpToTimestamp,
  onAdvanceNext,
}: QuizPanelProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceLevel>("confident");

  const questions = checkpoint.questions;
  const safeIdx = Math.min(questionIdx, Math.max(0, questions.length - 1));
  const question = questions[safeIdx];
  const existingAttempt = question ? attempts[question.id] : undefined;

  if (!question) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-400">
        No quiz items available for this checkpoint.
      </div>
    );
  }

  const handleSubmit = () => {
    if (selectedOption === null) return;
    const isCorrect = selectedOption === question.correctIndex;
    onRecordAttempt({
      questionId: question.id,
      checkpointId: checkpoint.id,
      selectedIndex: selectedOption,
      isCorrect,
      confidence,
      errorTag: isCorrect ? undefined : "Concept Misunderstood",
      attemptedAt: Date.now(),
    });
  };

  const handleResetForRetry = () => {
    setSelectedOption(null);
  };

  const isConfidentTrap =
    existingAttempt &&
    !existingAttempt.isCorrect &&
    existingAttempt.confidence === "confident";

  const isFragileWin =
    existingAttempt &&
    existingAttempt.isCorrect &&
    existingAttempt.confidence === "guessing";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
              Active-Recall Check • CP #{checkpoint.index}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-xs text-slate-300">
              {question.pyqTag}
            </span>
          </div>
          <h3 className="mt-1.5 text-sm font-semibold text-slate-200">
            {checkpoint.title}
          </h3>
        </div>

        {questions.length > 1 && (
          <div className="flex items-center gap-1.5">
            {questions.map((q, idx) => {
              const att = attempts[q.id];
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setQuestionIdx(idx);
                    setSelectedOption(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    idx === safeIdx
                      ? "bg-indigo-600 text-white"
                      : att?.isCorrect
                      ? "bg-emerald-500/20 text-emerald-300"
                      : att
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  Q{idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Prompt */}
      <p className="text-[15px] leading-relaxed font-medium text-slate-100">
        {question.prompt}
      </p>

      {/* Confidence Calibration */}
      {!existingAttempt && (
        <div className="mt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <HelpCircle className="h-3.5 w-3.5 text-indigo-400" />
            Step 1: How sure are you? (Detects silent misconceptions vs lucky guesses)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {CONFIDENCE_OPTIONS.map((c) => {
              const active = confidence === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConfidence(c.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? "border-indigo-500 bg-indigo-500/15 text-indigo-200"
                      : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-semibold">{c.label}</div>
                  <div className="text-[11px] opacity-75">{c.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Options */}
      <div className="mt-4 space-y-2.5">
        {question.options.map((opt, idx) => {
          const isSubmitted = Boolean(existingAttempt);
          const isSelected = isSubmitted
            ? existingAttempt?.selectedIndex === idx
            : selectedOption === idx;
          const isCorrectOpt = idx === question.correctIndex;

          let cardStyle =
            "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-600";
          if (!isSubmitted && isSelected) {
            cardStyle = "border-indigo-500 bg-indigo-500/15 text-white";
          } else if (isSubmitted && isCorrectOpt) {
            cardStyle = "border-emerald-500/70 bg-emerald-500/10 text-emerald-100";
          } else if (isSubmitted && isSelected && !isCorrectOpt) {
            cardStyle = "border-rose-500/70 bg-rose-500/10 text-rose-100";
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isSubmitted}
              onClick={() => setSelectedOption(idx)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${cardStyle}`}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/30 text-xs font-bold">
                {String.fromCharCode(65 + idx)}
              </span>
              <div className="flex-1">
                <div>{opt}</div>
                {isSubmitted && (isSelected || isCorrectOpt) && (
                  <p className="mt-1.5 text-xs opacity-85">
                    {question.distractorTraps[idx]}
                  </p>
                )}
              </div>
              {isSubmitted && isCorrectOpt && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              {isSubmitted && isSelected && !isCorrectOpt && (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Submit button */}
      {!existingAttempt ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Select an option to check mastery
          </span>
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={handleSubmit}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check Answer
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {/* Calibration Diagnostic Banner */}
          {isConfidentTrap && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div>
                <span className="font-bold text-rose-300">
                  High-Severity Concept Trap Caught!
                </span>{" "}
                You answered <strong>Confident</strong> but fell for a classic{" "}
                {question.pyqTag} distractor. Re-watching just this{" "}
                <button
                  type="button"
                  onClick={() => onJumpToTimestamp(checkpoint.startSec)}
                  className="underline decoration-rose-400 underline-offset-2 hover:text-white"
                >
                  {checkpoint.timestampLabel} segment
                </button>{" "}
                fixes this without re-watching the whole lecture.
              </div>
            </div>
          )}

          {isFragileWin && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <span className="font-bold text-amber-300">
                  Fragile Mastery (Lucky Guess):
                </span>{" "}
                You got it right, but marked <strong>Guessing</strong>. Added
                to your 5-minute Revision Queue so it sticks on exam day.
              </div>
            </div>
          )}

          {existingAttempt.isCorrect && !isFragileWin && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <span className="font-bold text-emerald-300">
                  Concept Mastered!
                </span>{" "}
                No need to re-watch this segment — skip ahead and save time.
              </div>
            </div>
          )}

          {/* Hinglish Hook + Explanation */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs leading-relaxed text-slate-300">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              PW Memory Hook: {question.hinglishHook}
            </div>
            <p className="text-slate-300">{question.explanation}</p>
          </div>

          {/* Error Tagging when wrong */}
          {!existingAttempt.isCorrect && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Tag className="h-3.5 w-3.5 text-rose-400" />
                Tag why you missed it (powers your Weakness Heatmap):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ERROR_TAGS.map((tag) => {
                  const active = existingAttempt.errorTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onUpdateErrorTag(question.id, tag)}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                        active
                          ? "border-rose-400 bg-rose-500/20 font-semibold text-rose-200"
                          : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => onJumpToTimestamp(checkpoint.startSec)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
            >
              <Play className="h-3.5 w-3.5 text-indigo-400" />
              Jump to {checkpoint.timestampLabel.split("–")[0].trim()}
            </button>

            <div className="flex items-center gap-2">
              {questions.length > 1 && safeIdx < questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIdx((i) => i + 1);
                    handleResetForRetry();
                  }}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Next Question →
                </button>
              )}
              {onAdvanceNext && (
                <button
                  type="button"
                  onClick={onAdvanceNext}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Resume Next Concept →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
