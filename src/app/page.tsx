"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  PlayCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { DEMO_LECTURES } from "@/data/demoLectures";
import {
  AttemptRecord,
  Checkpoint,
  ErrorTag,
  Lecture,
  MasteryStatus,
} from "@/types/lecture";
import { LecturePlayer } from "@/components/LecturePlayer";
import { QuizPanel } from "@/components/QuizPanel";
import { WeaknessHeatmap } from "@/components/WeaknessHeatmap";
import { ImportModal } from "@/components/ImportModal";
import { PmTelemetryDrawer } from "@/components/PmTelemetryDrawer";

type ActiveTab = "player" | "heatmap";

const STORAGE_KEY = "lecture-pulse-attempts-v1";

function computeCheckpointMastery(
  cp: Checkpoint,
  attempts: Record<string, AttemptRecord>
): MasteryStatus {
  const cpAttempts = cp.questions
    .map((q) => attempts[q.id])
    .filter((a): a is AttemptRecord => Boolean(a));

  if (cpAttempts.length === 0) return "untested";
  if (cpAttempts.some((a) => !a.isCorrect)) return "trap";
  if (cpAttempts.some((a) => a.confidence === "guessing")) return "fragile";
  return "mastered";
}

export default function HomePage() {
  const [lectures, setLectures] = useState<Lecture[]>(DEMO_LECTURES);
  const [activeLectureId, setActiveLectureId] = useState<string>(
    DEMO_LECTURES[0].id
  );
  const [attemptsByLecture, setAttemptsByLecture] = useState<
    Record<string, Record<string, AttemptRecord>>
  >({});

  const [activeTab, setActiveTab] = useState<ActiveTab>("player");
  const [selectedCheckpointId, setSelectedCheckpointId] = useState<string>(
    DEMO_LECTURES[0].checkpoints[0].id
  );
  const [currentSec, setCurrentSec] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.5);
  const [gateEnabled, setGateEnabled] = useState<boolean>(true);
  const [gatedCheckpoint, setGatedCheckpoint] = useState<Checkpoint | null>(
    null
  );
  const [dismissedGates, setDismissedGates] = useState<Record<string, boolean>>(
    {}
  );

  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [isPmOpen, setIsPmOpen] = useState<boolean>(false);

  // Hydrate persisted attempts
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setAttemptsByLecture(JSON.parse(saved));
      }
    } catch {
      // ignore storage issues
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(attemptsByLecture));
    } catch {
      // ignore storage issues
    }
  }, [attemptsByLecture]);

  const activeLecture = useMemo(
    () => lectures.find((l) => l.id === activeLectureId) || lectures[0],
    [lectures, activeLectureId]
  );

  const activeAttempts = useMemo(
    () => attemptsByLecture[activeLecture.id] || {},
    [attemptsByLecture, activeLecture.id]
  );

  const masteryMap = useMemo(() => {
    const map: Record<string, MasteryStatus> = {};
    for (const cp of activeLecture.checkpoints) {
      map[cp.id] = computeCheckpointMastery(cp, activeAttempts);
    }
    return map;
  }, [activeLecture, activeAttempts]);

  const activeCheckpoint = useMemo(
    () =>
      activeLecture.checkpoints.find((c) => c.id === selectedCheckpointId) ||
      activeLecture.checkpoints[0],
    [activeLecture, selectedCheckpointId]
  );

  // Playback simulation + Anti-Binge Checkpoint Gate
  useEffect(() => {
    if (!isPlaying || gatedCheckpoint) return;

    const timer = setInterval(() => {
      setCurrentSec((prev) => {
        const next = Math.min(
          activeLecture.durationSec,
          prev + Math.max(1, Math.round(speedMultiplier))
        );

        // Find checkpoint currently containing `prev`
        const currentCp = activeLecture.checkpoints.find(
          (cp) => prev >= cp.startSec && prev < cp.endSec
        );

        if (
          gateEnabled &&
          currentCp &&
          next >= currentCp.endSec - 2 &&
          masteryMap[currentCp.id] === "untested" &&
          !dismissedGates[currentCp.id]
        ) {
          setIsPlaying(false);
          setGatedCheckpoint(currentCp);
          setSelectedCheckpointId(currentCp.id);
          return currentCp.endSec - 2;
        }

        // Sync active checkpoint rail smoothly while scrubbing/playing
        const newCp = activeLecture.checkpoints.find(
          (cp) => next >= cp.startSec && next < cp.endSec
        );
        if (newCp && newCp.id !== selectedCheckpointId) {
          setSelectedCheckpointId(newCp.id);
        }

        if (next >= activeLecture.durationSec) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    isPlaying,
    gatedCheckpoint,
    speedMultiplier,
    gateEnabled,
    activeLecture,
    masteryMap,
    dismissedGates,
    selectedCheckpointId,
  ]);

  const handleSelectLecture = (lecture: Lecture) => {
    setActiveLectureId(lecture.id);
    setSelectedCheckpointId(lecture.checkpoints[0].id);
    setCurrentSec(0);
    setIsPlaying(false);
    setGatedCheckpoint(null);
    setDismissedGates({});
  };

  const handleRecordAttempt = (attempt: AttemptRecord) => {
    setAttemptsByLecture((prev) => ({
      ...prev,
      [activeLecture.id]: {
        ...(prev[activeLecture.id] || {}),
        [attempt.questionId]: attempt,
      },
    }));
    setGatedCheckpoint(null);
  };

  const handleUpdateErrorTag = (questionId: string, tag: ErrorTag) => {
    setAttemptsByLecture((prev) => {
      const current = prev[activeLecture.id]?.[questionId];
      if (!current) return prev;
      return {
        ...prev,
        [activeLecture.id]: {
          ...(prev[activeLecture.id] || {}),
          [questionId]: { ...current, errorTag: tag },
        },
      };
    });
  };

  const handleJumpToTimestamp = (sec: number) => {
    const targetCp =
      activeLecture.checkpoints.find(
        (cp) => sec >= cp.startSec && sec < cp.endSec
      ) || activeLecture.checkpoints[0];
    setCurrentSec(sec);
    setSelectedCheckpointId(targetCp.id);
    setGatedCheckpoint(null);
    setActiveTab("player");
  };

  const handleAdvanceNext = () => {
    const idx = activeLecture.checkpoints.findIndex(
      (c) => c.id === activeCheckpoint.id
    );
    if (idx >= 0 && idx + 1 < activeLecture.checkpoints.length) {
      const nextCp = activeLecture.checkpoints[idx + 1];
      setSelectedCheckpointId(nextCp.id);
      setCurrentSec(nextCp.startSec);
      setGatedCheckpoint(null);
    } else {
      setActiveTab("heatmap");
    }
  };

  const handleResetSession = () => {
    setAttemptsByLecture((prev) => {
      const copy = { ...prev };
      delete copy[activeLecture.id];
      return copy;
    });
    setCurrentSec(0);
    setIsPlaying(false);
    setGatedCheckpoint(null);
    setDismissedGates({});
    setSelectedCheckpointId(activeLecture.checkpoints[0].id);
  };

  const handleSimulateSampleSession = () => {
    const simulated: Record<string, AttemptRecord> = {};
    activeLecture.checkpoints.forEach((cp, idx) => {
      const q = cp.questions[0];
      if (!q) return;
      if (idx === 0) {
        simulated[q.id] = {
          questionId: q.id,
          checkpointId: cp.id,
          selectedIndex: q.correctIndex,
          isCorrect: true,
          confidence: "confident",
          attemptedAt: Date.now(),
        };
      } else if (idx === 1) {
        const wrongIdx = (q.correctIndex + 1) % q.options.length;
        simulated[q.id] = {
          questionId: q.id,
          checkpointId: cp.id,
          selectedIndex: wrongIdx,
          isCorrect: false,
          confidence: "confident",
          errorTag: "Concept Misunderstood",
          attemptedAt: Date.now(),
        };
      } else if (idx === 2) {
        simulated[q.id] = {
          questionId: q.id,
          checkpointId: cp.id,
          selectedIndex: q.correctIndex,
          isCorrect: true,
          confidence: "guessing",
          attemptedAt: Date.now(),
        };
      } else if (idx === 3) {
        const wrongIdx = (q.correctIndex + 2) % q.options.length;
        simulated[q.id] = {
          questionId: q.id,
          checkpointId: cp.id,
          selectedIndex: wrongIdx,
          isCorrect: false,
          confidence: "unsure",
          errorTag: "Sign / Unit Trap",
          attemptedAt: Date.now(),
        };
      }
    });
    setAttemptsByLecture((prev) => ({
      ...prev,
      [activeLecture.id]: simulated,
    }));
  };

  const handleLectureImported = (newLecture: Lecture) => {
    setLectures((prev) => [newLecture, ...prev]);
    handleSelectLecture(newLecture);
    setActiveTab("player");
  };

  const masteredCount = activeLecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "mastered"
  ).length;
  const weakCount = activeLecture.checkpoints.filter(
    (c) => masteryMap[c.id] === "trap" || masteryMap[c.id] === "fragile"
  ).length;

  return (
    <div className="min-h-screen bg-[#090b10] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090b10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">
                  LecturePulse
                </h1>
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  Backlog → Mastery
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Active-recall checkpoints &amp; Weakness Heatmap for 2-hr
                recorded lectures
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Transcript
            </button>

            <button
              type="button"
              onClick={() => setIsPmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:bg-slate-800"
            >
              <Activity className="h-3.5 w-3.5 text-indigo-400" />
              PM Telemetry
            </button>

            <button
              type="button"
              onClick={handleResetSession}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-400 hover:text-white"
              title="Reset current lecture attempts"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Lecture Demo Selector Strip */}
        <div className="border-t border-slate-800/60 bg-slate-950/60">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
            <span className="shrink-0 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Lectures:
            </span>
            {lectures.map((lec) => {
              const isSelected = lec.id === activeLecture.id;
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => handleSelectLecture(lec)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200"
                      : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{lec.subject}:</span>
                  <span className="max-w-[220px] truncate">{lec.title}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    ({lec.durationLabel})
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 hover:border-indigo-500 hover:text-indigo-300"
            >
              <Plus className="h-3.5 w-3.5" /> Custom
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Tab Switcher + Quick Status Pill */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("player")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                activeTab === "player"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <PlayCircle className="h-4 w-4" />
              Lecture &amp; Active-Recall Checkpoints
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("heatmap")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                activeTab === "heatmap"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Weakness Heatmap &amp; Time Saved
              {weakCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {weakCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {masteredCount}/{activeLecture.checkpoints.length} Mastered
            </span>
            {Object.keys(activeAttempts).length === 0 && (
              <button
                type="button"
                onClick={handleSimulateSampleSession}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-medium text-amber-300 transition hover:bg-amber-500/20"
              >
                <Flame className="h-3.5 w-3.5" />
                Simulate Student Session (Instant Heatmap Preview)
              </button>
            )}
          </div>
        </div>

        {activeTab === "player" ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left 7 Cols: Player + Concept Checkpoint Rail */}
            <div className="space-y-5 lg:col-span-7">
              <LecturePlayer
                lecture={activeLecture}
                currentSec={currentSec}
                isPlaying={isPlaying}
                speedMultiplier={speedMultiplier}
                gateEnabled={gateEnabled}
                gatedCheckpoint={gatedCheckpoint}
                activeCheckpoint={activeCheckpoint}
                masteryMap={masteryMap}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onSeek={(sec) => setCurrentSec(sec)}
                onChangeSpeed={(sp) => setSpeedMultiplier(sp)}
                onToggleGate={() => setGateEnabled((g) => !g)}
                onSelectCheckpoint={(cp) => {
                  setSelectedCheckpointId(cp.id);
                  setGatedCheckpoint(null);
                }}
                onOpenGateQuiz={() => {
                  if (gatedCheckpoint) {
                    setSelectedCheckpointId(gatedCheckpoint.id);
                    setGatedCheckpoint(null);
                  }
                }}
                onDismissGate={() => {
                  if (gatedCheckpoint) {
                    setDismissedGates((prev) => ({
                      ...prev,
                      [gatedCheckpoint.id]: true,
                    }));
                    setGatedCheckpoint(null);
                    setIsPlaying(true);
                  }
                }}
              />

              {/* Concept Checkpoints List */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-indigo-400" />
                    <h3 className="text-sm font-bold text-white">
                      Timestamped Concept Checkpoints (
                      {activeLecture.checkpoints.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Click to scrub &amp; test
                  </span>
                </div>

                <div className="space-y-2">
                  {activeLecture.checkpoints.map((cp) => {
                    const isSelected = cp.id === activeCheckpoint.id;
                    const st = masteryMap[cp.id] || "untested";
                    const badgeClass =
                      st === "mastered"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : st === "fragile"
                        ? "bg-amber-500/20 text-amber-300"
                        : st === "trap"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-slate-800 text-slate-400";

                    return (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => {
                          setSelectedCheckpointId(cp.id);
                          setCurrentSec(cp.startSec);
                          setGatedCheckpoint(null);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? "border-indigo-500/70 bg-indigo-500/10"
                            : "border-slate-800/80 bg-slate-950/60 hover:border-slate-700"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-indigo-300">
                              {cp.timestampLabel}
                            </span>
                            <span className="text-[11px] text-slate-500">•</span>
                            <span className="text-[11px] text-slate-400">
                              {cp.examWeightage}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs font-semibold text-slate-100">
                            {cp.index}. {cp.title}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}
                        >
                          {st}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Active-Recall Quiz Panel */}
            <div className="space-y-4 lg:col-span-5">
              <QuizPanel
                key={activeCheckpoint.id}
                checkpoint={activeCheckpoint}
                attempts={activeAttempts}
                onRecordAttempt={handleRecordAttempt}
                onUpdateErrorTag={handleUpdateErrorTag}
                onJumpToTimestamp={handleJumpToTimestamp}
                onAdvanceNext={handleAdvanceNext}
              />

              {/* Grounding Integrity Pill */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
                <div className="font-semibold text-slate-200">
                  Checkpoint Summary
                </div>
                <p className="mt-1 leading-relaxed">
                  {activeCheckpoint.summary}
                </p>
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[11px]">
                  <span>
                    Source:{" "}
                    <strong className="text-slate-300">
                      {activeLecture.sourceMode}
                    </strong>
                  </span>
                  <span>
                    Grounded spans:{" "}
                    <strong className="text-emerald-400">
                      {activeLecture.validationReport.groundedTimestamps}/
                      {activeLecture.validationReport.totalCheckpoints}
                    </strong>{" "}
                    (Drifts fixed: {activeLecture.validationReport.fixedDrifts})
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <WeaknessHeatmap
            lecture={activeLecture}
            attempts={activeAttempts}
            masteryMap={masteryMap}
            onJumpToCheckpoint={(cp) => handleJumpToTimestamp(cp.startSec)}
            onStartTargetedDrill={(cp) => {
              setSelectedCheckpointId(cp.id);
              setCurrentSec(cp.startSec);
              setActiveTab("player");
            }}
          />
        )}
      </main>

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onLectureReady={handleLectureImported}
      />

      <PmTelemetryDrawer
        isOpen={isPmOpen}
        onClose={() => setIsPmOpen(false)}
        lecture={activeLecture}
        attempts={activeAttempts}
        masteryMap={masteryMap}
      />
    </div>
  );
}
