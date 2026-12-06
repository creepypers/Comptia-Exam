# CompTIA Security+ (SY0-701) Simulator — Implementation Plan

- [x] **Step 1**: Write design spec, plan checklist, `.gitignore`, and scaffold React + TypeScript + Vite + Tailwind + Vitest project.
- [x] **Step 2**: Build `scripts/pbq_data.py` and `scripts/extract_exams.py`, extract all 270 questions into `src/data/exam-{a,b,c}.json`, and cross-validate 100% against PDF Quick Answers.
- [x] **Step 3**: Implement core TypeScript types and pure engine modules (`domains.ts`, `scoring.ts`, `timer.ts`, `storage.ts`) using TDD with Vitest (`dataIntegrity.test.ts`, `scoring.test.ts`, `timer.test.ts`, `storage.test.ts`).
- [x] **Step 4**: Build responsive Pearson VUE UI (`LauncherScreen`, `BriefingScreen`, `PearsonHeader/Toolbar/Footer`, `McqView`, all 5 PBQ widgets + `NetworkTopologySvg`, `ItemReviewScreen`, `WhiteboardModal`, `CalculatorModal`, `ScoreReportScreen`, `QuestionReviewCard`, `App.tsx`, `App.test.tsx`).
- [x] **Step 5**: Run full verification (`extract_exams.py`, `vitest`, `tsc --noEmit`, `vite build`, live server check) and commit to git.
