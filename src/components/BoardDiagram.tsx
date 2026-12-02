"use client";

import React from "react";
import { DiagramType } from "@/types/lecture";

interface BoardDiagramProps {
  type: DiagramType;
  checkpointIndex: number;
}

export function BoardDiagram({ type, checkpointIndex }: BoardDiagramProps) {
  if (type === "inertia-axis") {
    return (
      <svg
        viewBox="0 0 360 150"
        className="h-32 w-full rounded-lg border border-slate-700/60 bg-slate-950/80 p-2"
        aria-label="Moment of inertia and parallel axis diagram"
      >
        {/* Disc + COM Axis */}
        <ellipse
          cx="105"
          cy="82"
          rx="58"
          ry="24"
          fill="rgba(99, 102, 241, 0.16)"
          stroke="#818cf8"
          strokeWidth="2"
        />
        <line
          x1="105"
          y1="20"
          x2="105"
          y2="132"
          stroke="#34d399"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <circle cx="105" cy="82" r="4" fill="#34d399" />
        <text x="111" y="34" fill="#6ee7b7" fontSize="10" fontWeight="600">
          I_com (Anchor)
        </text>

        {/* Parallel shifted axis */}
        <line
          x1="163"
          y1="20"
          x2="163"
          y2="132"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <text x="168" y="34" fill="#fcd34d" fontSize="10" fontWeight="600">
          I = I_com + Md²
        </text>
        <line
          x1="105"
          y1="115"
          x2="163"
          y2="115"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
        <text x="128" y="128" fill="#cbd5e1" fontSize="10">
          d
        </text>

        {/* Relative bar comparison */}
        <text x="235" y="28" fill="#94a3b8" fontSize="9.5" fontWeight="600">
          k²/R² RATIO
        </text>
        <rect x="235" y="38" width="100" height="10" rx="3" fill="#6366f1" />
        <text x="235" y="60" fill="#cbd5e1" fontSize="8.5">
          Ring (1.00)
        </text>
        <rect x="235" y="68" width="67" height="10" rx="3" fill="#38bdf8" />
        <text x="235" y="90" fill="#cbd5e1" fontSize="8.5">
          Hollow Sph (0.67)
        </text>
        <rect x="235" y="98" width="50" height="10" rx="3" fill="#34d399" />
        <text x="235" y="120" fill="#cbd5e1" fontSize="8.5">
          Disc (0.50) | Solid (0.40)
        </text>
      </svg>
    );
  }

  if (type === "carbocation") {
    return (
      <svg
        viewBox="0 0 360 150"
        className="h-32 w-full rounded-lg border border-slate-700/60 bg-slate-950/80 p-2"
        aria-label="Carbocation rearrangement and backside attack diagram"
      >
        <text x="18" y="24" fill="#94a3b8" fontSize="10" fontWeight="600">
          2° CARBOCATION → 1,2-H⁻ SHIFT → 3° CARBOCATION
        </text>
        {/* 2 deg C+ */}
        <circle
          cx="70"
          cy="78"
          r="24"
          fill="rgba(251, 191, 36, 0.14)"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <text x="53" y="82" fill="#fde68a" fontSize="12" fontWeight="700">
          2° C⁺
        </text>

        {/* Curved shift arrow */}
        <path
          d="M 102 64 Q 145 32 186 64"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.2"
        />
        <polygon points="189,67 180,65 186,58" fill="#38bdf8" />
        <text x="115" y="42" fill="#7dd3fc" fontSize="10" fontWeight="600">
          1,2-H⁻ Shift
        </text>

        {/* 3 deg C+ */}
        <circle
          cx="220"
          cy="78"
          r="26"
          fill="rgba(52, 211, 153, 0.16)"
          stroke="#34d399"
          strokeWidth="2"
        />
        <text x="202" y="82" fill="#6ee7b7" fontSize="12" fontWeight="700">
          3° C⁺
        </text>

        {/* Nu- attack */}
        <line
          x1="286"
          y1="78"
          x2="252"
          y2="78"
          stroke="#f472b6"
          strokeWidth="2"
        />
        <polygon points="248,78 256,74 256,82" fill="#f472b6" />
        <text x="292" y="82" fill="#f9a8d4" fontSize="11" fontWeight="700">
          Nu⁻
        </text>

        <text x="18" y="132" fill="#94a3b8" fontSize="9.5">
          sp² Planar Intermediate • Check Rearrangement Before Attack
        </text>
      </svg>
    );
  }

  if (type === "cardiac-ecg") {
    return (
      <svg
        viewBox="0 0 360 150"
        className="h-32 w-full rounded-lg border border-slate-700/60 bg-slate-950/80 p-2"
        aria-label="ECG P-QRS-T waveform diagram"
      >
        <text x="16" y="22" fill="#94a3b8" fontSize="10" fontWeight="600">
          STANDARD ECG WAVEFORM (0.8s CARDIAC CYCLE)
        </text>
        {/* Baseline + P-QRS-T */}
        <polyline
          fill="none"
          stroke="#34d399"
          strokeWidth="2.4"
          points="16,95 52,95 64,82 76,95 110,95 118,104 128,34 138,116 146,95 190,95 212,72 234,95 340,95"
        />
        {/* Labels */}
        <text x="60" y="74" fill="#7dd3fc" fontSize="11" fontWeight="700">
          P
        </text>
        <text x="120" y="28" fill="#fbbf24" fontSize="11" fontWeight="700">
          QRS
        </text>
        <text x="208" y="64" fill="#f472b6" fontSize="11" fontWeight="700">
          T
        </text>

        {/* End of T marker */}
        <line
          x1="234"
          y1="56"
          x2="234"
          y2="122"
          stroke="#fb7185"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <text x="240" y="118" fill="#fda4af" fontSize="9.5" fontWeight="600">
          End of T = End of Systole
        </text>
        <text x="16" y="136" fill="#94a3b8" fontSize="9">
          Atrial Depol (P) → Ventricular Depol (QRS) → Repol (T)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 150"
      className="h-32 w-full rounded-lg border border-slate-700/60 bg-slate-950/80 p-2"
      aria-label="Concept checkpoint diagram"
    >
      <rect
        x="20"
        y="34"
        width="92"
        height="50"
        rx="8"
        fill="rgba(99, 102, 241, 0.18)"
        stroke="#818cf8"
        strokeWidth="1.5"
      />
      <text x="34" y="63" fill="#c7d2fe" fontSize="10.5" fontWeight="600">
        1. Core Rule
      </text>
      <line x1="112" y1="59" x2="136" y2="59" stroke="#64748b" strokeWidth="2" />
      <rect
        x="136"
        y="34"
        width="92"
        height="50"
        rx="8"
        fill="rgba(251, 191, 36, 0.14)"
        stroke="#fbbf24"
        strokeWidth="1.5"
      />
      <text x="148" y="63" fill="#fde68a" fontSize="10.5" fontWeight="600">
        2. Boundary
      </text>
      <line x1="228" y1="59" x2="252" y2="59" stroke="#64748b" strokeWidth="2" />
      <rect
        x="252"
        y="34"
        width="90"
        height="50"
        rx="8"
        fill="rgba(52, 211, 153, 0.16)"
        stroke="#34d399"
        strokeWidth="1.5"
      />
      <text x="262" y="63" fill="#6ee7b7" fontSize="10.5" fontWeight="600">
        3. PYQ Trap
      </text>
      <text x="20" y="120" fill="#94a3b8" fontSize="10">
        Checkpoint #{checkpointIndex} Concept Grounding Flow
      </text>
    </svg>
  );
}
