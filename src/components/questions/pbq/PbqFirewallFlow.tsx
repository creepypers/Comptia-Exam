import { gradeQuestion } from '../../../engine/scoring';
import type { ExamMode, PbqFirewallFlowQuestion, UserAnswer } from '../../../types/exam';
import { PbqExplanationPanel } from './PbqExplanationPanel';
import { PbqHeader } from './PbqHeader';

interface PbqFirewallFlowProps {
  question: PbqFirewallFlowQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'pbq-firewall-flow' }> | undefined;
  isChecked: boolean;
  onChangeAnswer: (decisions: Record<string, 'ALLOWED' | 'BLOCKED'>) => void;
  onCheckAnswer: () => void;
}

export function PbqFirewallFlow({
  question,
  mode,
  answer,
  isChecked,
  onChangeAnswer,
  onCheckAnswer,
}: PbqFirewallFlowProps) {
  const decisions = answer?.decisions ?? {};
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;

  function setDecision(flowId: string, val: 'ALLOWED' | 'BLOCKED') {
    if (showFeedback) return;
    onChangeAnswer({ ...decisions, [flowId]: val });
  }

  const filledCount = question.flows.filter((f) => Boolean(decisions[f.id])).length;

  return (
    <div className="max-w-5xl mx-auto">
      <PbqHeader
        subtitle="Review the firewall rulebase below and classify each traffic flow as ALLOWED or BLOCKED."
        disabled={showFeedback}
        onReset={() => onChangeAnswer({})}
      />

      <p className="text-sm sm:text-base text-[#1A1F24] leading-relaxed mb-4">{question.prompt}</p>

      {/* Read-only Firewall Rules Table */}
      <div className="overflow-x-auto rounded-md border border-[#C5D1DC] mb-6">
        <table className="w-full text-left border-collapse min-w-[560px]">
          <thead>
            <tr className="bg-[#E8EEF3] text-[#003E6B] text-xs font-bold uppercase border-b border-[#C5D1DC]">
              <th className="px-3 py-2">Rule #</th>
              <th className="px-3 py-2">Source IP</th>
              <th className="px-3 py-2">Destination IP</th>
              <th className="px-3 py-2">Protocol</th>
              <th className="px-3 py-2">Port #</th>
              <th className="px-3 py-2">Allow / Block</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] font-mono text-xs sm:text-sm bg-white">
            {question.firewallRules.map((rule) => (
              <tr key={rule.ruleNumber} className="hover:bg-[#F8FAFC]">
                <td className="px-3 py-2 font-sans font-bold text-[#003E6B]">{rule.ruleNumber}</td>
                <td className="px-3 py-2">{rule.sourceIp}</td>
                <td className="px-3 py-2">{rule.destIp}</td>
                <td className="px-3 py-2">{rule.protocol}</td>
                <td className="px-3 py-2">{rule.port || '—'}</td>
                <td className="px-3 py-2 font-sans">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                      rule.action === 'Allow'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    {rule.action}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Traffic Flow Categorization */}
      <div className="space-y-2.5">
        {question.flows.map((flow) => {
          const val = decisions[flow.id];
          const flowOk = grade?.subResults?.[flow.id];
          const cardClass = showFeedback
            ? flowOk
              ? 'border-[#15803D] bg-[#DCFCE7]/40'
              : 'border-[#B91C1C] bg-[#FEE2E2]/40'
            : 'border-[#C5D1DC] bg-white';

          return (
            <div
              key={flow.id}
              className={`rounded-md border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cardClass}`}
            >
              <span className="text-sm sm:text-base text-[#1A1F24]">{flow.description}</span>

              <div className="inline-flex rounded border border-[#94A3B8] overflow-hidden shrink-0 self-start sm:self-auto">
                {(['ALLOWED', 'BLOCKED'] as const).map((choice) => {
                  const active = val === choice;
                  const activeStyle =
                    choice === 'ALLOWED'
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#B91C1C] text-white';
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={showFeedback}
                      onClick={() => setDecision(flow.id, choice)}
                      className={`px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors ${
                        active ? activeStyle : 'bg-white text-[#52606D] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {mode === 'practice' && !showFeedback && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onCheckAnswer}
            disabled={filledCount === 0}
            className="px-4 py-2 rounded font-semibold text-sm bg-[#005A9C] hover:bg-[#003E6B] disabled:opacity-45 text-white transition-colors"
          >
            Check Answer
          </button>
        </div>
      )}

      {showFeedback && grade && (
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
  );
}
