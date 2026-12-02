"use client";

import React from "react";
import {
  Activity,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  TrendingUp,
  X,
} from "lucide-react";
import { AttemptRecord, Lecture, MasteryStatus } from "@/types/lecture";

interface PmTelemetryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lecture: Lecture;
  attempts: Record<string, AttemptRecord>;
  masteryMap: Record<string, MasteryStatus>;
}

export function PmTelemetryDrawer({
  isOpen,
  onClose,
  lecture,
  attempts,
  masteryMap,
}: PmTelemetryDrawerProps) {
  if (!isOpen) return null;

  const attemptList = Object.values(attempts);
  const checkpointsTested = lecture.checkpoints.filter(
    (c) => (masteryMap[c.id] || "untested") !== "untested"
  ).length;
  const trapsCaught = attemptList.filter(
    (a) => !a.isCorrect && a.confidence === "confident"
  ).length;
  const fragileWins = attemptList.filter(
    (a) => a.isCorrect && a.confidence === "guessing"
  ).length;
  const masteredCount = lecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "mastered"
  ).length;

  const fullMin = Math.round(lecture.durationSec / 60);
  const weakMin = lecture.checkpoints
    .filter((c) => masteryMap[c.id] === "trap" || masteryMap[c.id] === "fragile")
    .reduce(
      (acc, c) => acc + Math.max(2, Math.round((c.endSec - c.startSec) / 60)),
      0
    );
  const savedMin = Math.max(0, fullMin - weakMin);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm">
      <div className="h-full w-full max-w-md overflow-y-auto border-l border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              APM Product Telemetry &amp; Grounding
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-xs">
          {/* Live Session Metrics */}
          <div>
            <h3 className="mb-2.5 font-semibold tracking-wide text-slate-400 uppercase">
              Live Session Funnel
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Checkpoint Coverage</div>
                <div className="mt-1 text-lg font-bold text-white">
                  {checkpointsTested} / {lecture.checkpoints.length}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Silent Traps Caught</div>
                <div className="mt-1 text-lg font-bold text-rose-400">
                  {trapsCaught}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Lucky Guesses Flagged</div>
                <div className="mt-1 text-lg font-bold text-amber-300">
                  {fragileWins}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Re-watch Time Saved</div>
                <div className="mt-1 text-lg font-bold text-emerald-400">
                  {savedMin} min
                </div>
              </div>
            </div>
          </div>

          {/* Grounding Validator Report */}
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <div className="flex items-center gap-2 font-bold text-indigo-200">
              <Cpu className="h-4 w-4 text-indigo-400" />
              AI Validation &amp; Timestamp Grounder
            </div>
            <div className="mt-2 space-y-1.5 text-slate-300">
              <div>
                Engine Mode:{" "}
                <span className="font-mono font-semibold text-white">
                  {lecture.sourceMode}
                </span>
              </div>
              <div>
                Schema Valid:{" "}
                <span className="font-semibold text-emerald-300">
                  {lecture.validationReport.schemaValid ? "PASS" : "REPAIRED"}
                </span>{" "}
                • Drifts Repaired:{" "}
                <span className="font-mono font-semibold text-amber-300">
                  {lecture.validationReport.fixedDrifts}
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-300">
                {lecture.validationReport.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Key Product Decisions */}
          <div className="space-y-3">
            <h3 className="font-semibold tracking-wide text-slate-400 uppercase">
              Core Product Decisions
            </h3>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                1. Confidence-Weighted Mastery
              </div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Raw MCQ accuracy hides lucky guesses and high-confidence
                misconceptions. Pairing confidence with correctness catches
                silent exam traps early.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                2. Anti-Binge Gate + Timestamp Jump
              </div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Backlog students watch at 2x speed without retention. Gating at
                concept boundaries and linking errors back to exact timestamps
                cuts re-watch time by {Math.round((savedMin / Math.max(1, fullMin)) * 100)}%.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                3. Mastered Blocks ({masteredCount}/{lecture.checkpoints.length})
              </div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Students explicitly see what they can safely skip, reducing
                backlog anxiety and increasing D7 revision completion.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
