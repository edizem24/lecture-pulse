import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  formatSeconds,
  parseTranscriptFallback,
  validateAndGroundLecture,
} from "@/lib/lectureParser";
import { ExamTrack, Lecture, SubjectTag } from "@/types/lecture";

interface AnalyzeBody {
  title?: string;
  subject?: SubjectTag;
  exam?: ExamTrack;
  durationMinutes?: number;
  transcript?: string;
  apiKey?: string;
}

function extractJsonObject(rawText: string): unknown {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("No JSON object returned by model");
  }
  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
}

export async function POST(req: NextRequest) {
  let body: AnalyzeBody;
  try {
    body = (await req.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const title = (body.title || "Custom Recorded Lecture").trim();
  const subject: SubjectTag = body.subject || "Physics";
  const exam: ExamTrack = body.exam || "JEE Main & Adv";
  const durationMinutes = Math.max(10, Math.min(300, Number(body.durationMinutes) || 90));
  const transcript = (body.transcript || "").trim();

  if (!transcript) {
    return NextResponse.json(
      { error: "Transcript cannot be empty." },
      { status: 400 }
    );
  }

  const effectiveKey = (body.apiKey || process.env.GEMINI_API_KEY || "").trim();

  if (!effectiveKey) {
    const fallbackLecture = parseTranscriptFallback({
      title,
      subject,
      exam,
      transcript,
      durationMinutes,
    });
    return NextResponse.json({ lecture: fallbackLecture });
  }

  try {
    const client = new GoogleGenAI({ apiKey: effectiveKey });
    const durationSec = durationMinutes * 60;

    const systemInstruction = `You are an expert Indian JEE/NEET EdTech curriculum designer (PhysicsWallah style).
Convert a recorded lecture transcript into 3 to 5 sequential concept checkpoints with active-recall MCQs.
Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary):
{
  "checkpoints": [
    {
      "title": "short concept title",
      "startSec": 0,
      "endSec": 1200,
      "boardSnapshot": {
        "heading": "board slide heading",
        "keyEquations": ["eq1", "eq2"],
        "visualNote": "concise visual takeaway"
      },
      "summary": "2 sentence clear explanation",
      "hinglishIntuition": "1 punchy Hinglish memory hook",
      "trapAlert": "1 common JEE/NEET exam trap",
      "examWeightage": "Must-Know" | "High" | "Medium",
      "questions": [
        {
          "prompt": "conceptual MCQ testing a trap",
          "options": ["opt A", "opt B", "opt C", "opt D"],
          "correctIndex": 0,
          "distractorTraps": ["why A is right/wrong", "why B", "why C", "why D"],
          "explanation": "clear step-by-step reasoning",
          "hinglishHook": "short Hinglish hook",
          "pyqTag": "JEE/NEET Concept Check"
        }
      ]
    }
  ]
}
All startSec and endSec values MUST be integers strictly between 0 and ${durationSec}.`;

    const interaction = await client.interactions.create({
      model: "gemini-3.8-flash",
      system_instruction: systemInstruction,
      input: `Lecture Title: ${title}\nSubject: ${subject}\nTarget Exam: ${exam}\nTotal Duration: ${durationSec} seconds (${durationMinutes} min)\n\nTranscript:\n${transcript.slice(0, 24000)}`,
      store: false,
    });

    const rawText = interaction.output_text || "";
    const parsed = extractJsonObject(rawText) as {
      checkpoints?: Lecture["checkpoints"];
    };

    if (!parsed.checkpoints || !Array.isArray(parsed.checkpoints) || parsed.checkpoints.length === 0) {
      throw new Error("Model returned empty checkpoints array");
    }

    const rawLecture: Lecture = {
      id: `ai-${Date.now()}`,
      title,
      batch: "Gemini 3.8 Flash Parsed",
      instructor: "AI + Grounding Validator",
      subject,
      exam,
      durationSec,
      durationLabel: formatSeconds(durationSec),
      sourceMode: "gemini-ai",
      validationReport: {
        totalCheckpoints: parsed.checkpoints.length,
        groundedTimestamps: parsed.checkpoints.length,
        fixedDrifts: 0,
        schemaValid: true,
        notes: ["Generated via Gemini 3.8 Flash and verified by Timestamp Grounder."],
      },
      checkpoints: parsed.checkpoints,
    };

    const validated = validateAndGroundLecture(rawLecture);
    return NextResponse.json({ lecture: validated });
  } catch (err) {
    // Graceful degradation to deterministic smart parser if API fails or key is invalid
    const fallbackLecture = parseTranscriptFallback({
      title,
      subject,
      exam,
      transcript,
      durationMinutes,
    });
    fallbackLecture.validationReport.notes.unshift(
      `Gemini call fell back to Smart Grounder (${err instanceof Error ? err.message : "network/key error"}).`
    );
    return NextResponse.json({ lecture: fallbackLecture });
  }
}
