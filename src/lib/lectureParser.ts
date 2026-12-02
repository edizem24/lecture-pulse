import {
  Checkpoint,
  DiagramType,
  ExamTrack,
  Lecture,
  SubjectTag,
  ValidationReport,
} from "@/types/lecture";

export function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function parseTimestampToSeconds(raw: string): number | null {
  const cleaned = raw.trim().replace(/[\[\]()]/g, "");
  const parts = cleaned.split(":").map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;
  if (parts.length === 2) {
    const [m, s] = parts;
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return h * 3600 + m * 60 + s;
  }
  return null;
}

function inferDiagramType(subject: SubjectTag, text: string): DiagramType {
  const lower = text.toLowerCase();
  if (subject === "Physics" || lower.includes("inertia") || lower.includes("torque")) {
    return "inertia-axis";
  }
  if (
    subject === "Chemistry" ||
    lower.includes("carbocation") ||
    lower.includes("sn1") ||
    lower.includes("sn2")
  ) {
    return "carbocation";
  }
  if (
    subject === "Biology" ||
    lower.includes("cardiac") ||
    lower.includes("ecg") ||
    lower.includes("heart")
  ) {
    return "cardiac-ecg";
  }
  return "generic";
}

/**
 * Deterministic validator & grounding guard that repairs LLM timestamp drifts,
 * non-monotonic checkpoint spans, and malformed quiz arrays.
 */
export function validateAndGroundLecture(raw: Lecture): Lecture {
  const notes: string[] = [];
  let fixedDrifts = 0;
  const maxDuration = Math.max(raw.durationSec || 3600, 300);

  const sorted = [...raw.checkpoints].sort((a, b) => a.startSec - b.startSec);
  const total = Math.max(sorted.length, 1);
  let cursor = 0;

  const repairedCheckpoints: Checkpoint[] = sorted.map((cp, idx) => {
    let startSec = Number.isFinite(cp.startSec) ? Math.max(0, Math.floor(cp.startSec)) : cursor;
    let endSec = Number.isFinite(cp.endSec) ? Math.floor(cp.endSec) : startSec + Math.floor(maxDuration / total);

    if (startSec < cursor) {
      notes.push(`Checkpoint ${idx + 1} overlapped previous segment (${formatSeconds(startSec)} < ${formatSeconds(cursor)}); snapped monotonically.`);
      startSec = cursor;
      fixedDrifts += 1;
    }

    if (startSec >= maxDuration) {
      startSec = Math.max(0, maxDuration - Math.max(60, (total - idx) * 120));
      fixedDrifts += 1;
    }

    if (endSec <= startSec + 30) {
      const remaining = Math.max(60, maxDuration - startSec);
      const slice = Math.floor(remaining / Math.max(1, total - idx));
      endSec = Math.min(maxDuration, startSec + Math.max(60, slice));
      notes.push(`Checkpoint ${idx + 1} had collapsed duration; expanded to ${formatSeconds(startSec)} – ${formatSeconds(endSec)}.`);
      fixedDrifts += 1;
    }

    if (endSec > maxDuration) {
      notes.push(`Checkpoint ${idx + 1} exceeded lecture duration (${formatSeconds(endSec)} > ${formatSeconds(maxDuration)}); clamped.`);
      endSec = maxDuration;
      fixedDrifts += 1;
    }

    cursor = endSec;

    const safeQuestions = (cp.questions || []).map((q, qIdx) => {
      const options = Array.isArray(q.options) && q.options.length >= 2
        ? q.options.slice(0, 4)
        : ["Option A", "Option B", "Option C", "Option D"];
      while (options.length < 4) {
        options.push(`Distractor ${options.length + 1}`);
      }
      const correctIndex =
        typeof q.correctIndex === "number" &&
        q.correctIndex >= 0 &&
        q.correctIndex < options.length
          ? q.correctIndex
          : 0;
      const traps = Array.isArray(q.distractorTraps) && q.distractorTraps.length === 4
        ? q.distractorTraps
        : options.map((_, i) =>
            i === correctIndex
              ? "Correct reasoning grounded in the lecture checkpoint."
              : "Watch out for the boundary condition or sign trap highlighted in this segment."
          );

      return {
        ...q,
        id: q.id || `${cp.id || `cp-${idx + 1}`}-q-${qIdx + 1}`,
        options,
        correctIndex,
        distractorTraps: traps,
        hinglishHook: q.hinglishHook || cp.hinglishIntuition || "Concept anchor yaad rakho!",
        pyqTag: q.pyqTag || `${raw.exam} Concept Check`,
      };
    });

    return {
      ...cp,
      id: cp.id || `cp-${idx + 1}`,
      index: idx + 1,
      startSec,
      endSec,
      timestampLabel: `${formatSeconds(startSec)} – ${formatSeconds(endSec)}`,
      boardSnapshot: {
        heading: cp.boardSnapshot?.heading || cp.title,
        keyEquations:
          cp.boardSnapshot?.keyEquations?.length > 0
            ? cp.boardSnapshot.keyEquations.slice(0, 4)
            : ["Core Principle → Boundary Condition → Exam Trap"],
        visualNote:
          cp.boardSnapshot?.visualNote || cp.summary.slice(0, 140),
        diagramType:
          cp.boardSnapshot?.diagramType ||
          inferDiagramType(raw.subject, `${cp.title} ${cp.summary}`),
      },
      questions: safeQuestions,
    };
  });

  if (fixedDrifts === 0) {
    notes.push("All AI/parsed timestamps verified monotonically within lecture bounds.");
  }

  const validationReport: ValidationReport = {
    totalCheckpoints: repairedCheckpoints.length,
    groundedTimestamps: repairedCheckpoints.length,
    fixedDrifts,
    schemaValid: repairedCheckpoints.every((c) => c.questions.length > 0 && c.title.length > 0),
    notes,
  };

  return {
    ...raw,
    durationSec: maxDuration,
    durationLabel: formatSeconds(maxDuration),
    validationReport,
    checkpoints: repairedCheckpoints,
  };
}

/**
 * Deterministic smart fallback parser that works offline / without any API key.
 * Splits raw lecture transcripts by explicit timestamps or semantic paragraphs and
 * extracts formulas, traps, and diagnostic MCQs.
 */
export function parseTranscriptFallback(params: {
  title: string;
  subject: SubjectTag;
  exam: ExamTrack;
  transcript: string;
  durationMinutes?: number;
}): Lecture {
  const { title, subject, exam, transcript, durationMinutes = 90 } = params;
  const lines = transcript
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const tsRegex = /^[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?\s*[-–—:]?\s*(.*)$/;

  interface Segment {
    startSec: number;
    textLines: string[];
  }

  const segments: Segment[] = [];
  let hasExplicitTs = false;

  for (const line of lines) {
    const match = line.match(tsRegex);
    if (match) {
      const sec = parseTimestampToSeconds(match[1]);
      if (sec !== null) {
        hasExplicitTs = true;
        segments.push({
          startSec: sec,
          textLines: match[2] ? [match[2]] : [],
        });
        continue;
      }
    }
    if (segments.length === 0) {
      segments.push({ startSec: 0, textLines: [line] });
    } else {
      segments[segments.length - 1].textLines.push(line);
    }
  }

  // Group into 3-5 cohesive checkpoints
  const targetCount = Math.min(5, Math.max(3, Math.ceil(segments.length / 2)));
  const fallbackDuration = Math.max(
    durationMinutes * 60,
    hasExplicitTs && segments.length > 0
      ? segments[segments.length - 1].startSec + 600
      : 5400
  );

  const grouped: Segment[] = [];
  if (segments.length <= 1) {
    // Split plain prose into 3-4 balanced chunks
    const words = lines.join(" ").split(/\s+/).filter(Boolean);
    const chunkCount = words.length > 90 ? 4 : 3;
    const perChunk = Math.max(10, Math.ceil(words.length / chunkCount));
    for (let i = 0; i < chunkCount; i++) {
      const slice = words.slice(i * perChunk, (i + 1) * perChunk).join(" ");
      if (slice.trim()) {
        grouped.push({
          startSec: Math.floor((i * fallbackDuration) / chunkCount),
          textLines: [slice],
        });
      }
    }
  } else if (segments.length > targetCount) {
    const step = Math.ceil(segments.length / targetCount);
    for (let i = 0; i < segments.length; i += step) {
      const batch = segments.slice(i, i + step);
      grouped.push({
        startSec: batch[0].startSec,
        textLines: batch.flatMap((b) => b.textLines),
      });
    }
  } else {
    grouped.push(...segments);
  }

  const checkpoints: Checkpoint[] = grouped.map((seg, idx) => {
    const joined = seg.textLines.join(" ").trim();
    const sentences = joined
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const firstSentence = sentences[0] || `Concept Block ${idx + 1}`;
    const heading =
      firstSentence.length > 62
        ? `${firstSentence.slice(0, 58)}...`
        : firstSentence;

    const equationMatches =
      joined.match(/[A-Za-z0-9_]+\s*[=∝→<>]+\s*[^.,;]{2,36}/g) || [];

    const nextStart =
      idx + 1 < grouped.length ? grouped[idx + 1].startSec : fallbackDuration;

    const summary =
      sentences.slice(0, 2).join(" ") ||
      "Key derivation and problem-solving heuristic covered in this lecture block.";

    const trapSentence =
      sentences.find((s) =>
        /(trap|mistake|never|only|except|wrong|careful|confuse|avoid)/i.test(s)
      ) ||
      `Verify boundary conditions and units before applying the main rule from "${heading}".`;

    return {
      id: `custom-cp-${idx + 1}`,
      index: idx + 1,
      title: heading.replace(/[:.]+$/, ""),
      startSec: seg.startSec,
      endSec: Math.max(seg.startSec + 180, nextStart),
      timestampLabel: "",
      boardSnapshot: {
        heading: heading.replace(/[:.]+$/, ""),
        keyEquations:
          equationMatches.length > 0
            ? equationMatches.slice(0, 3)
            : [`Core Rule #${idx + 1}: ${heading.slice(0, 44)}`],
        visualNote: summary.slice(0, 150),
        diagramType: inferDiagramType(subject, joined),
      },
      summary,
      hinglishIntuition: `Is segment (${formatSeconds(seg.startSec)}) ka crux: "${heading.slice(0, 52)}" — formula lagane se pehle condition check zaroor karo!`,
      trapAlert: trapSentence,
      examWeightage: idx === 0 || idx === grouped.length - 1 ? "Must-Know" : "High",
      questions: [
        {
          id: `custom-q-${idx + 1}`,
          prompt: `Based on Checkpoint ${idx + 1} ("${heading.slice(0, 65)}"), which statement accurately captures the core rule or exam condition taught here?`,
          options: [
            summary.length > 105 ? `${summary.slice(0, 102)}...` : summary,
            "The relationship holds universally with zero boundary or medium conditions.",
            "You can ignore sign conventions and reference frames in standard exam problems.",
            "Memorizing the final constant alone is enough without checking derivation assumptions.",
          ],
          correctIndex: 0,
          distractorTraps: [
            "Correct! This matches the exact concept & condition established in this timestamp block.",
            "Exam questions specifically test where the assumption breaks down.",
            "Ignoring sign/reference conditions is the #1 cause of negative marking.",
            "Checking assumptions prevents trap options in JEE/NEET.",
          ],
          explanation: `Grounded at ${formatSeconds(seg.startSec)}: ${summary} Key trap to avoid: ${trapSentence}`,
          hinglishHook: "Condition check first, calculation second!",
          pyqTag: `${exam} Smart-Parsed Check`,
        },
      ],
    };
  });

  return validateAndGroundLecture({
    id: `custom-${Date.now()}`,
    title: title || "Custom Uploaded Lecture",
    batch: "Custom Transcript Import",
    instructor: "Smart Transcript Grounder",
    subject,
    exam,
    durationSec: fallbackDuration,
    durationLabel: formatSeconds(fallbackDuration),
    sourceMode: "smart-fallback",
    validationReport: {
      totalCheckpoints: checkpoints.length,
      groundedTimestamps: checkpoints.length,
      fixedDrifts: 0,
      schemaValid: true,
      notes: [],
    },
    checkpoints,
  });
}
