export type SubjectTag = "Physics" | "Chemistry" | "Biology" | "Mathematics";

export type ExamTrack = "JEE Main & Adv" | "NEET UG";

export type ConfidenceLevel = "guessing" | "unsure" | "confident";

export type ErrorTag =
  | "Formula Forgotten"
  | "Sign / Unit Trap"
  | "Concept Misunderstood"
  | "Time / Calculation Slip";

export type MasteryStatus = "untested" | "mastered" | "fragile" | "trap";

export type DiagramType =
  | "inertia-axis"
  | "carbocation"
  | "cardiac-ecg"
  | "generic";

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  distractorTraps: string[];
  explanation: string;
  hinglishHook: string;
  pyqTag: string;
}

export interface BoardSnapshot {
  heading: string;
  keyEquations: string[];
  visualNote: string;
  diagramType: DiagramType;
}

export interface Checkpoint {
  id: string;
  index: number;
  title: string;
  startSec: number;
  endSec: number;
  timestampLabel: string;
  boardSnapshot: BoardSnapshot;
  summary: string;
  hinglishIntuition: string;
  trapAlert: string;
  examWeightage: "Must-Know" | "High" | "Medium";
  questions: QuizQuestion[];
}

export interface ValidationReport {
  totalCheckpoints: number;
  groundedTimestamps: number;
  fixedDrifts: number;
  schemaValid: boolean;
  notes: string[];
}

export interface Lecture {
  id: string;
  title: string;
  batch: string;
  instructor: string;
  subject: SubjectTag;
  exam: ExamTrack;
  durationSec: number;
  durationLabel: string;
  sourceMode: "demo" | "gemini-ai" | "smart-fallback";
  validationReport: ValidationReport;
  checkpoints: Checkpoint[];
}

export interface AttemptRecord {
  questionId: string;
  checkpointId: string;
  selectedIndex: number;
  isCorrect: boolean;
  confidence: ConfidenceLevel;
  errorTag?: ErrorTag;
  attemptedAt: number;
}
