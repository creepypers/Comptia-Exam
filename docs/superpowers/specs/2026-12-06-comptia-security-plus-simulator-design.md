# CompTIA Security+ (SY0-701) Pearson VUE Practice Exam Simulator — Design Specification

## 1. Overview & Scope
A responsive web application reproducing the **CompTIA / Pearson VUE** exam interface for **CompTIA Security+ (SY0-701)**, powered by all **270 questions** from Professor Messer's *SY0-701 Practice Exams v18* (Exam A, Exam B, Exam C — 90 questions each: 5 Performance-Based Questions + 85 Multiple-Choice Questions).

## 2. Modes & User Flows
- **Exam Mode (90:00)**:
  - Authentic 90-minute countdown timer (`MM:SS`, clickable show/hide, yellow warning `<10:00`, red `<05:00`, auto-submit at `00:00`).
  - No answer feedback during the exam; candidate can Flag for Review, Strikethrough eliminated options, use Whiteboard and Calculator, jump via Item Review, and submit for full grading.
- **Practice Mode (Untimed)**:
  - No time limit; optional filter by **SY0-701 Domain (1.0–5.0)** or **PBQs Only**.
  - Instant **Check Answer** button revealing Professor Messer's complete explanation (correct explanation, all incorrect option explanations, SY0-701 Objective, and Professor Messer video link).
- **UI Language**: 100% English Pearson VUE UI chrome (`Time Remaining`, `Question X of 90`, `Flag for Review`, `Item Review`, `Whiteboard`, `Calculator`, `Previous`, `Next`, `End Exam`, `End Review`).

## 3. Authentic Pearson VUE Responsive UI
- **Color Palette**:
  - Header & Footer: `#005A9C` with `#003E6B` accents and white text
  - Secondary Toolbar: `#E8EEF3` with `#C5D1DC` hairline borders
  - Canvas: `#FFFFFF` with `#1A1F24` text
  - Selection highlight: `#EBF4FC` / `#005A9C`
  - Flag Gold: `#D97706` / `#FEF3C7`
  - Correct / Incorrect (Practice & Review only): `#15803D` / `#DCFCE7` and `#B91C1C` / `#FEE2E2`
- **Responsive Layout**:
  - Desktop (`>=1024px`): Full-height `h-dvh` shell with anchored header/toolbar/footer, scrollable central canvas, two-column PBQ workspaces.
  - Tablet & Mobile (`<768px`): Stacked PBQ cards, touch-friendly tap/select + `↑`/`↓` controls alongside drag-and-drop, compact header, fixed bottom navigation bar.

## 4. Data Architecture & Verification (`scripts/`)
- `scripts/pbq_data.py`: Exact transcriptions of all 15 PBQs (`A1–A5`, `B1–B5`, `C1–C5`) verified against PDF question and detailed answer pages.
- `scripts/extract_exams.py`: Parses all 255 MCQs (`A6–A90`, `B6–B90`, `C6–C90`) from the PDF using `pdftotext -layout`, cross-validating every single MCQ answer against each exam's *Multiple Choice Quick Answers* table.
- Outputs `src/data/exam-a.json`, `src/data/exam-b.json`, `src/data/exam-c.json`.

## 5. Question Types (`src/types/exam.ts`)
1. `mcq`: Single-select (`Choose one.`) and multi-select (`Select TWO.` / `Select THREE.`, supporting options up to `G`) with optional monospace exhibit (`<pre>`).
2. `pbq-matching` (10 PBQs: `A1, A3, A4, B1, B4, B5, C2, C3, C4, C5`): Term bank + target prompts, configurable `allowReuse`.
3. `pbq-bucket` (2 PBQs: `A2, B2`): Multi-item target buckets with drag-and-drop + click-to-assign.
4. `pbq-ordering` (1 PBQ: `B3`): 7-item ordered list with drag-and-drop + `↑`/`↓` buttons.
5. `pbq-firewall-config` (1 PBQ: `A5`): Interactive DMZ/Internal SVG network topology + 3-row stateful firewall configuration table (graded order-independently).
6. `pbq-firewall-flow` (1 PBQ: `C1`): Read-only 7-rule firewall table + 6 `ALLOWED`/`BLOCKED` flow toggles.

## 6. Engine Modules & Persistence (`src/engine/`)
- `domains.ts`: Official SY0-701 domain titles and exam weights.
- `scoring.ts`: Exact & partial-credit PBQ scoring, order-independent A5 rule evaluation, domain breakdown (1.0–5.0), estimated CompTIA 100–900 scaled score, and Messer readiness tier.
- `timer.ts`: Timestamp-resilient 90-minute countdown timer.
- `storage.ts`: Versioned `localStorage` persistence for active session resume and completed exam history.

## 7. Verification Strategy
- Python extraction validation: 270 total questions, 90 per exam, 100% Quick Answer cross-check pass.
- Vitest suite: data integrity (`270` questions), scoring edge cases, timer formatting/severity/resilience, `localStorage` read/write/corruption fallback.
- TypeScript `tsc --noEmit` and Vite production build `npm run build`.
