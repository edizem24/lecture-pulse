"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Flame,
  Play,
  Sparkles,
} from "lucide-react";
import {
  AttemptRecord,
  Checkpoint,
  ErrorTag,
  Lecture,
  MasteryStatus,
} from "@/types/lecture";

interface WeaknessHeatmapProps {
  lecture: Lecture;
  attempts: Record<string, AttemptRecord>;
  masteryMap: Record<string, MasteryStatus>;
  onJumpToCheckpoint: (cp: Checkpoint) => void;
  onStartTargetedDrill: (cp: Checkpoint) => void;
}

export function WeaknessHeatmap({
  lecture,
  attempts,
  masteryMap,
  onJumpToCheckpoint,
  onStartTargetedDrill,
}: WeaknessHeatmapProps) {
  const [copied, setCopied] = useState(false);

  const totalCheckpoints = lecture.checkpoints.length;
  const masteredCount = lecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "mastered"
  ).length;
  const trapCount = lecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "trap"
  ).length;
  const fragileCount = lecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "fragile"
  ).length;

  const weakCheckpoints = lecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "trap" || masteryMap[c.id] === "fragile"
  );

  const reWatchMinutesNeeded = weakCheckpoints.reduce(
    (acc, cp) => acc + Math.max(2, Math.round((cp.endSec - cp.startSec) / 60)),
    0
  );
  const fullMinutes = Math.round(lecture.durationSec / 60);
  const minutesSaved = Math.max(0, fullMinutes - reWatchMinutesNeeded);
  const savedPct =
    fullMinutes > 0 ? Math.round((minutesSaved / fullMinutes) * 100) : 0;

  // Error tag breakdown
  const errorCounts: Record<ErrorTag, number> = {
    "Formula Forgotten": 0,
    "Sign / Unit Trap": 0,
    "Concept Misunderstood": 0,
    "Time / Calculation Slip": 0,
  };
  Object.values(attempts).forEach((a) => {
    if (!a.isCorrect && a.errorTag) {
      errorCounts[a.errorTag] = (errorCounts[a.errorTag] || 0) + 1;
    }
  });

  // Priority queue: Trap first, then Fragile, then Untested Must-Know
  const priorityQueue = [...lecture.checkpoints]
    .filter((c) => masteryMap[c.id] !== "mastered")
    .sort((a, b) => {
      const score = (cp: Checkpoint) => {
        const st = masteryMap[cp.id] || "untested";
        const stWeight = st === "trap" ? 100 : st === "fragile" ? 60 : 20;
        const exWeight =
          cp.examWeightage === "Must-Know"
            ? 30
            : cp.examWeightage === "High"
            ? 15
            : 5;
        return stWeight + exWeight;
      };
      return score(b) - score(a);
    });

  const buildCheatSheetMarkdown = () => {
    const targets =
      weakCheckpoints.length > 0 ? weakCheckpoints : lecture.checkpoints;
    const lines = [
      `# ${lecture.title} — Targeted Revision Sheet`,
      `**Track:** ${lecture.exam} (${lecture.subject}) | **Time Saved:** ${minutesSaved} min (${savedPct}%)`,
      "",
      ...targets.flatMap((cp) => [
        `## ${cp.index}. ${cp.title} (${cp.timestampLabel}) [${(
          masteryMap[cp.id] || "untested"
        ).toUpperCase()}]`,
        `- **Key Equations:** ${cp.boardSnapshot.keyEquations.join(" | ")}`,
        `- **Hinglish Hook:** ${cp.hinglishIntuition}`,
        `- **Trap Alert:** ${cp.trapAlert}`,
        "",
      ]),
    ];
    return lines.join("\n");
  };

  const handleCopyCheatSheet = async () => {
    try {
      await navigator.clipboard.writeText(buildCheatSheetMarkdown());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleDownloadCheatSheet = () => {
    const blob = new Blob([buildCheatSheetMarkdown()], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lecture.id}-revision-sheet.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (st: MasteryStatus) => {
    switch (st) {
      case "mastered":
        return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
      case "fragile":
        return "border-amber-500/40 bg-amber-500/15 text-amber-300";
      case "trap":
        return "border-rose-500/40 bg-rose-500/15 text-rose-300";
      default:
        return "border-slate-700 bg-slate-800 text-slate-400";
    }
  };

  return (
    <div className="space-y-5">
      {/* ROI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-300">
            <span>Re-watch Time Saved</span>
            <Clock className="h-4 w-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {minutesSaved} min{" "}
            <span className="text-sm font-semibold text-emerald-300">
              ({savedPct}%)
            </span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-200/80">
            Revise {reWatchMinutesNeeded} min of weak blocks instead of{" "}
            {fullMinutes} min full video
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Mastered Checkpoints</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {masteredCount} / {totalCheckpoints}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Safe to skip during final revision
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-rose-300">
            <span>Concept Traps Caught</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{trapCount}</div>
          <p className="mt-1 text-[11px] text-rose-200/80">
            Wrong answers (incl. confident misconceptions)
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-amber-300">
            <span>Fragile / Lucky Guesses</span>
            <Flame className="h-4 w-4" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {fragileCount}
          </div>
          <p className="mt-1 text-[11px] text-amber-200/80">
            Flagged for Day-1 spaced repetition
          </p>
        </div>
      </div>

      {/* Heatmap Matrix + Priority Fix Queue */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                Concept Weakness Heatmap
              </h3>
              <p className="text-xs text-slate-400">
                Click any block to jump directly to its lecture timestamp or
                drill it
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCheatSheet}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Sheet
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadCheatSheet}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Download className="h-3.5 w-3.5" /> Export .MD
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {lecture.checkpoints.map((cp) => {
              const st = masteryMap[cp.id] || "untested";
              const cpAttempts = cp.questions
                .map((q) => attempts[q.id])
                .filter(Boolean);
              const latestTag = cpAttempts.find((a) => a?.errorTag)?.errorTag;

              return (
                <div
                  key={cp.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-slate-700"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">
                        {cp.timestampLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadge(
                          st
                        )}`}
                      >
                        {st}
                      </span>
                      {latestTag && (
                        <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-300">
                          {latestTag}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 truncate text-sm font-semibold text-slate-100">
                      {cp.index}. {cp.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToCheckpoint(cp)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      <Play className="h-3 w-3 text-indigo-400" />
                      Re-watch
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartTargetedDrill(cp)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/30"
                    >
                      <Sparkles className="h-3 w-3" />
                      Drill
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Fix-Next Queue & Spaced Repetition */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <h3 className="text-sm font-bold text-white">
              &ldquo;Fix Next&rdquo; Exam-ROI Queue
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Ranked by Exam Weightage × Weakness Severity
            </p>

            {priorityQueue.length === 0 ? (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                All checkpoints mastered! Schedule a quick Day-3 recall check to
                lock in retention.
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {priorityQueue.slice(0, 3).map((cp, rank) => (
                  <div
                    key={cp.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="font-bold text-indigo-400">
                          #{rank + 1} Priority
                        </span>
                        <span>•</span>
                        <span>{cp.examWeightage}</span>
                      </div>
                      <div className="truncate text-xs font-semibold text-slate-100">
                        {cp.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartTargetedDrill(cp)}
                      className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Fix Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">
                Error Pattern & Spaced Repetition
              </h3>
            </div>
            <div className="mt-3 space-y-2">
              {(Object.keys(errorCounts) as ErrorTag[]).map((tag) => (
                <div
                  key={tag}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-slate-300">{tag}</span>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-slate-200">
                    {errorCounts[tag]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-center text-[11px]">
              <div className="rounded-lg bg-slate-950 p-2">
                <div className="font-bold text-rose-300">Day +1</div>
                <div className="text-slate-400">
                  {trapCount + fragileCount} weak blocks
                </div>
              </div>
              <div className="rounded-lg bg-slate-950 p-2">
                <div className="font-bold text-amber-300">Day +3</div>
                <div className="text-slate-400">PYQ mix check</div>
              </div>
              <div className="rounded-lg bg-slate-950 p-2">
                <div className="font-bold text-emerald-300">Day +7</div>
                <div className="text-slate-400">Full retention gate</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
