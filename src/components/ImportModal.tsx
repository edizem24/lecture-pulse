"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cpu,
  FileText,
  KeyRound,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { ExamTrack, Lecture, SubjectTag } from "@/types/lecture";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLectureReady: (lecture: Lecture) => void;
}

const SAMPLE_TRANSCRIPT = `00:00 Rotational Inertia Basics - Why I = sum(m*r^2). Mass far from axis increases I quadratically. Ring = MR^2, Disc = 0.5 MR^2.
18:30 Parallel Axis Theorem I = I_com + Md^2. Trap: Never jump between two non-COM axes directly without passing through Center of Mass!
39:15 Perpendicular Axis Theorem I_z = I_x + I_y. Valid ONLY for 2D planar lamina, never for 3D spheres.
58:40 Cavity Superposition: I_rem = I_whole - I_cavity. Always shift cavity I_cm to the same target axis using +m*d^2.`;

export function ImportModal({
  isOpen,
  onClose,
  onLectureReady,
}: ImportModalProps) {
  const [title, setTitle] = useState(
    "Electrostatics L-02: Gauss Law, Flux & Spherical Shell Traps"
  );
  const [subject, setSubject] = useState<SubjectTag>("Physics");
  const [exam, setExam] = useState<ExamTrack>("JEE Main & Adv");
  const [durationMinutes, setDurationMinutes] = useState(95);
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPT);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) {
      setError("Paste a lecture transcript or timestamped notes first.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          exam,
          durationMinutes,
          transcript,
          apiKey: apiKey.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze lecture.");
      }
      onLectureReady(data.lecture);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not parse lecture."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-4 w-4" />
              Import Any Recorded Lecture Transcript
            </div>
            <h2 className="mt-1 text-lg font-bold text-white">
              Convert Raw Transcript → Grounded Checkpoints
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Lecture Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectTag)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Mathematics">Mathematics</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Target Exam
              </label>
              <select
                value={exam}
                onChange={(e) => setExam(e.target.value as ExamTrack)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="JEE Main & Adv">JEE Main & Adv</option>
                <option value="NEET UG">NEET UG</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Duration (min)
              </label>
              <input
                type="number"
                min={10}
                max={300}
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Math.max(10, Number(e.target.value) || 60))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <FileText className="h-3.5 w-3.5 text-indigo-400" />
                Timestamped Transcript or Class Notes
              </label>
              <button
                type="button"
                onClick={() =>
                  setTranscript(
                    `00:00 Electric Flux (Phi = E·A·cos theta). Area vector is ALWAYS perpendicular outward from closed surface.\n24:10 Gauss Law (Phi = q_in / eps_0). Only charges INSIDE the Gaussian surface contribute to net flux, though E on the surface depends on ALL charges!\n52:00 Conducting vs Non-Conducting Solid Sphere E-field: Inside conductor E = 0; inside uniform non-conducting sphere E = rho*r / (3*eps_0) proportional to r.\n76:30 Trap Alert: Never apply Gauss Law directly to an asymmetric cube unless symmetrical flux cancellation holds.`
                  )
                }
                className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
              >
                Load Electrostatics Sample
              </button>
            </div>
            <textarea
              rows={6}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste YouTube/PW lecture transcript with timestamps like 00:00, 18:30... or plain notes"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              Optional Gemini API Key (Leave blank to use server key or Smart
              Parser Fallback)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza... (optional — works without any key via Smart Grounder)"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
            <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                All outputs pass through our deterministic Timestamp &amp;
                Schema Grounder to eliminate hallucinated durations.
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Grounding Checkpoints...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Generate Checkpoints &amp; Quiz
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
