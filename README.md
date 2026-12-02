# LecturePulse — Active-Recall Companion for Recorded Lectures

> **Turns 2-hour recorded JEE/NEET lectures into timestamped concept checkpoints, confidence-calibrated micro-quizzes, and a Weakness Heatmap.**

Built for **backlog & recorded-lecture learners** (PhysicsWallah Lakshya / Arjuna / Yakeen tracks) who binge-watch 1.5–2 hour classes at 2× speed and lose ~70% of derivations and exam traps within 48 hours.

## Key Capabilities
1. **1-Click Preloaded PW-Style Lectures + Live Transcript Import**:
   - Preloaded JEE Physics (Rotational Motion), NEET/JEE Organic Chemistry (SN1/SN2 & Carbocation Rearrangements), and NEET Biology (Cardiac Cycle & ECG).
   - Paste any raw or timestamped lecture transcript to parse into checkpoints via **Gemini 3.8 Flash** (`@google/genai` Interactions API) or our zero-key **Deterministic Smart Grounder** fallback.
2. **Anti-Binge Checkpoint Gate**:
   - Segmented lecture timeline pauses at concept boundaries until the student completes a 45-second active-recall check.
3. **Confidence-Weighted Mastery**:
   - Pairs confidence (`Guessing` / `Unsure` / `Confident`) with correctness to detect **High-Severity Concept Traps** (confident & wrong) vs **Fragile Mastery** (lucky guesses).
4. **Weakness Heatmap & Re-watch ROI**:
   - Calculates exact minutes saved vs re-watching full 2-hour recordings, tags error patterns, ranks a **Fix Next** queue, and exports a targeted `.md` revision cheat-sheet.
5. **Timestamp & Schema Grounding Validator**:
   - Repairs non-monotonic, overlapping, or out-of-bounds AI-generated timestamps before rendering.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional Live Gemini 3.8 Flash Mode
Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. Without a key, LecturePulse automatically runs in 1-Click Demo + Smart Parser Fallback Mode so reviewers can test every workflow immediately.

## Deploy to Vercel
1. Push this directory to GitHub.
2. Import the repository on [vercel.com/new](https://vercel.com/new).
3. (Optional) Add `GEMINI_API_KEY` in Project Settings → Environment Variables.
4. Click **Deploy**.
