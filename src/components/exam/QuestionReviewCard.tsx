import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Flag, XCircle } from 'lucide-react';
import { SY0_701_DOMAINS } from '../../engine/domains';
import type { Question, QuestionGradeResult, UserAnswer } from '../../types/exam';
import { McqExplanationPanel } from '../questions/ExplanationPanel';
import { PbqExplanationPanel } from '../questions/pbq/PbqExplanationPanel';

interface QuestionReviewCardProps {
  index: number;
  question: Question;
  answer: UserAnswer | undefined;
  grade: QuestionGradeResult;
  isFlagged: boolean;
  comment?: string;
}

function summarizeUserAnswer(question: Question, answer: UserAnswer | undefined): string {
  if (!answer || answer.kind !== question.kind) return 'Unanswered';
  switch (question.kind) {
    case 'mcq': {
      const sel = (answer as Extract<UserAnswer, { kind: 'mcq' }>).selected;
      return sel.length > 0 ? sel.join(', ') : 'Unanswered';
    }
    case 'pbq-matching': {
      const a = (answer as Extract<UserAnswer, { kind: 'pbq-matching' }>).assignments;
      const entries = question.rows.map((r) => `${a[r.id] || '—'}`);
      return entries.join(' | ');
    }
    case 'pbq-bucket': {
      const b = (answer as Extract<UserAnswer, { kind: 'pbq-bucket' }>).buckets;
      return question.buckets
        .map((t) => `${t.title}: ${(b[t.id] ?? []).join(', ') || '—'}`)
        .join(' ; ');
    }
    case 'pbq-ordering': {
      const o = (answer as Extract<UserAnswer, { kind: 'pbq-ordering' }>).order;
      return o.join(' -> ');
    }
    case 'pbq-firewall-config': {
      const rules = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-config' }>).rules;
      return rules
        .map((r, i) => `R${i + 1}: ${r.sourceIp || '?'}->${r.destIp || '?'} ${r.protocol || '?'}/${r.port || '?'} ${r.action || '?'}`)
        .join(' | ');
    }
    case 'pbq-firewall-flow': {
      const d = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-flow' }>).decisions;
      return question.flows.map((f) => d[f.id] || '—').join(' | ');
    }
  }
}

export function QuestionReviewCard({
  index,
  question,
  answer,
  grade,
  isFlagged,
  comment,
}: QuestionReviewCardProps) {
  const [expanded, setExpanded] = useState(!grade.isCorrect);
  const domainInfo = SY0_701_DOMAINS[question.domain];

  return (
    <div
      className={`rounded-md border bg-white overflow-hidden ${
        grade.isCorrect ? 'border-[#C5D1DC]' : 'border-[#FCA5A5]'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-3 text-left flex items-start justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          {grade.isCorrect ? (
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
              <span className="font-bold text-[#003E6B]">
                Q{index + 1} ({question.id})
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#E8EEF3] text-[#003E6B] font-semibold">
                {question.kind === 'mcq' ? 'MCQ' : 'PBQ'}
              </span>
              <span className="text-[#52606D]">
                Domain {domainInfo.code}
              </span>
              {isFlagged && (
                <span className="inline-flex items-center gap-1 text-[#92400E] bg-[#FEF3C7] px-1.5 py-0.5 rounded font-semibold">
                  <Flag className="w-3 h-3 fill-[#D97706] text-[#D97706]" /> Flagged
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-[#1A1F24] line-clamp-2">{question.prompt}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs font-semibold text-[#52606D]">
          <span>
            {grade.earnedPoints}/{grade.maxPoints}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] bg-[#FAFBFD]">
          <p className="text-sm text-[#1A1F24] whitespace-pre-line mb-2">{question.prompt}</p>

          {question.kind === 'mcq' && question.exhibit && (
            <pre className="my-3 p-3 rounded border border-[#C5D1DC] bg-white font-mono text-xs overflow-x-auto">
              {question.exhibit}
            </pre>
          )}

          <div className="text-xs text-[#52606D] bg-white border border-[#E2E8F0] rounded p-2.5 mb-2">
            <strong>Your Response:</strong> {summarizeUserAnswer(question, answer)}
          </div>

          {comment && (
            <div className="text-xs text-[#003E6B] bg-[#EBF4FC] border border-[#9CB8D0] rounded p-2.5 mb-2">
              <strong>Your Comment:</strong> {comment}
            </div>
          )}

          {question.kind === 'mcq' && (
            <McqExplanationPanel
              question={question}
              userSelected={answer?.kind === 'mcq' ? answer.selected : []}
              isCorrect={grade.isCorrect}
            />
          )}

          {question.kind === 'pbq-matching' && (
            <PbqExplanationPanel
              question={question}
              grade={grade}
              items={question.rows.map((r) => ({
                label: r.prompt,
                expected: r.correctOption,
                explanation: r.explanation,
                correct: grade.subResults?.[r.id],
              }))}
            />
          )}

          {question.kind === 'pbq-bucket' && (
            <PbqExplanationPanel
              question={question}
              grade={grade}
              items={question.buckets.map((b) => ({
                label: b.subtitle ? `${b.title} (${b.subtitle})` : b.title,
                expected: b.correctItems.join(', '),
                explanation: b.explanation,
                correct: grade.subResults?.[b.id],
              }))}
            />
          )}

          {question.kind === 'pbq-ordering' && (
            <PbqExplanationPanel
              question={question}
              grade={grade}
              items={[
                {
                  label: 'Incident Response Order',
                  expected: question.correctOrder.join(' -> '),
                  explanation: question.explanation,
                  correct: grade.isCorrect,
                },
              ]}
            />
          )}

          {question.kind === 'pbq-firewall-config' && (
            <PbqExplanationPanel
              question={question}
              grade={grade}
              items={question.correctRules.map((r, i) => ({
                label: question.requirements[i] ?? `Rule ${i + 1}`,
                expected: `${r.sourceIp} -> ${r.destIp} (${r.protocol}/${r.port}) [${r.action}]`,
                explanation: r.explanation,
              }))}
            />
          )}

          {question.kind === 'pbq-firewall-flow' && (
            <PbqExplanationPanel
              question={question}
              grade={grade}
              items={question.flows.map((f) => ({
                label: f.description,
                expected: f.correctAction,
                explanation: f.explanation,
                correct: grade.subResults?.[f.id],
              }))}
            />
          )}
        </div>
      )}
    </div>
  );
}
