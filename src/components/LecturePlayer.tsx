"use client";

import React from "react";
import {
  AlertCircle,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { Checkpoint, Lecture, MasteryStatus } from "@/types/lecture";
import { BoardDiagram } from "@/components/BoardDiagram";
import { formatSeconds } from "@/lib/lectureParser";

interface LecturePlayerProps {
  lecture: Lecture;
  currentSec: number;
  isPlaying: boolean;
  speedMultiplier: number;
  gateEnabled: boolean;
  gatedCheckpoint: Checkpoint | null;
  activeCheckpoint: Checkpoint;
  masteryMap: Record<string, MasteryStatus>;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleGate: () => void;
  onSelectCheckpoint: (cp: Checkpoint) => void;
  onOpenGateQuiz: () => void;
  onDismissGate: () => void;
}

const SPEED_OPTIONS = [
  { label: "1×", value: 1 },
  { label: "1.5×", value: 1.5 },
  { label: "2×", value: 2 },
  { label: "60× Demo", value: 60 },
];

export function LecturePlayer({
  lecture,
  currentSec,
  isPlaying,
  speedMultiplier,
  gateEnabled,
  gatedCheckpoint,
  activeCheckpoint,
  masteryMap,
  onTogglePlay,
  onSeek,
  onChangeSpeed,
  onToggleGate,
  onSelectCheckpoint,
  onOpenGateQuiz,
  onDismissGate,
}: LecturePlayerProps) {
  const progressPct = Math.min(
    100,
    Math.max(0, (currentSec / Math.max(1, lecture.durationSec)) * 100)
  );

  const getSegmentBg = (status: MasteryStatus, isActive: boolean) => {
    const ring = isActive ? "ring-2 ring-white/70" : "";
    switch (status) {
      case "mastered":
        return `bg-emerald-500/80 ${ring}`;
      case "fragile":
        return `bg-amber-500/80 ${ring}`;
      case "trap":
        return `bg-rose-500/85 ${ring}`;
      default:
        return `bg-slate-700/90 ${ring}`;
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl">
      {/* Top Player Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/60 px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
              {lecture.subject} • {lecture.exam}
            </span>
            <span className="text-xs text-slate-400">{lecture.batch}</span>
          </div>
          <h2 className="mt-1 truncate text-sm font-semibold text-slate-100">
            {lecture.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleGate}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            gateEnabled
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border-slate-700 bg-slate-800 text-slate-400"
          }`}
          title="Automatically pause at the end of untested checkpoints to test recall before binge-watching ahead"
        >
          <Lock className="h-3.5 w-3.5" />
          Active-Recall Gate: {gateEnabled ? "ON" : "OFF"}
        </button>
      </div>

      {/* Simulated Chalkboard Video Canvas */}
      <div className="relative bg-gradient-to-br from-[#0d1322] via-[#0a0f1c] to-[#080b12] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-300">
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying ? "animate-pulse bg-emerald-400" : "bg-slate-500"
              }`}
            />
            CP #{activeCheckpoint.index} • {activeCheckpoint.timestampLabel}
          </span>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
            {activeCheckpoint.examWeightage} Weightage
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="text-base font-bold text-white">
              {activeCheckpoint.boardSnapshot.heading}
            </h3>
            <div className="mt-3 space-y-1.5">
              {activeCheckpoint.boardSnapshot.keyEquations.map((eq, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-indigo-500/20 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-indigo-200"
                >
                  {eq}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {activeCheckpoint.boardSnapshot.visualNote}
            </p>
          </div>

          <div className="lg:col-span-5">
            <BoardDiagram
              type={activeCheckpoint.boardSnapshot.diagramType}
              checkpointIndex={activeCheckpoint.index}
            />
            <div className="mt-2.5 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-200">
              <span className="font-semibold text-amber-300">
                PW Hinglish Hook:
              </span>{" "}
              {activeCheckpoint.hinglishIntuition}
            </div>
          </div>
        </div>

        {/* Active-Recall Checkpoint Gate Overlay */}
        {gatedCheckpoint && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90 p-5 backdrop-blur-sm">
            <div className="max-w-md rounded-2xl border border-indigo-500/40 bg-slate-900 p-5 text-center shadow-2xl">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold tracking-wide text-indigo-300 uppercase">
                Anti-Binge Checkpoint Gate
              </p>
              <h4 className="mt-1 text-base font-bold text-white">
                Pause & Verify CP #{gatedCheckpoint.index}:{" "}
                {gatedCheckpoint.title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Watching past this block without testing drops 48-hour recall by
                ~70%. Take a 45-second check before unlocking the next segment.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenGateQuiz}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Take 45s Active-Recall Check
                </button>
                <button
                  type="button"
                  onClick={onDismissGate}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Skip for Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Segmented Checkpoint Timeline & Controls */}
      <div className="border-t border-slate-800 bg-slate-950/75 px-4 py-3.5">
        {/* Segmented Bar */}
        <div className="relative mb-3">
          <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full bg-slate-900 p-0.5">
            {lecture.checkpoints.map((cp) => {
              const widthPct =
                ((cp.endSec - cp.startSec) / Math.max(1, lecture.durationSec)) *
                100;
              const status = masteryMap[cp.id] || "untested";
              const isActive = cp.id === activeCheckpoint.id;
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => {
                    onSelectCheckpoint(cp);
                    onSeek(cp.startSec);
                  }}
                  style={{ width: `${Math.max(widthPct, 4)}%` }}
                  className={`h-full rounded-full transition hover:brightness-110 ${getSegmentBg(
                    status,
                    isActive
                  )}`}
                  title={`CP #${cp.index}: ${cp.title} (${cp.timestampLabel}) — ${status}`}
                />
              );
            })}
          </div>
          {/* Playhead dot */}
          <div
            className="pointer-events-none absolute top-1/2 h-4 w-1.5 -translate-y-1/2 rounded-full bg-white shadow"
            style={{ left: `calc(${progressPct}% - 3px)` }}
          />
        </div>

        {/* Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Play Lecture
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSeek(Math.max(0, currentSec - 300))}
              className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-white"
              title="Rewind 5 min"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <span className="ml-1 font-mono text-xs text-slate-300">
              {formatSeconds(currentSec)}{" "}
              <span className="text-slate-500">/ {lecture.durationLabel}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeSpeed(opt.value)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  speedMultiplier === opt.value
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
                title={
                  opt.value === 60
                    ? "Demo scrub speed: triggers the Checkpoint Gate in seconds!"
                    : `Playback speed ${opt.label}`
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trap Alert Strip */}
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <div>
            <span className="font-semibold text-amber-300">Exam Trap Alert:</span>{" "}
            {activeCheckpoint.trapAlert}
          </div>
        </div>
      </div>
    </div>
  );
}
