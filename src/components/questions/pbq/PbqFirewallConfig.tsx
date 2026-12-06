import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { gradeQuestion } from '../../../engine/scoring';
import type {
  ExamMode,
  FirewallRuleEntry,
  PbqFirewallConfigQuestion,
  UserAnswer,
} from '../../../types/exam';
import { NetworkTopologySvg } from './NetworkTopologySvg';
import { PbqExplanationPanel } from './PbqExplanationPanel';
import { PbqHeader } from './PbqHeader';

interface PbqFirewallConfigProps {
  question: PbqFirewallConfigQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'pbq-firewall-config' }> | undefined;
  isChecked: boolean;
  onChangeAnswer: (rules: FirewallRuleEntry[]) => void;
  onCheckAnswer: () => void;
}

const EMPTY_RULES: FirewallRuleEntry[] = [
  { sourceIp: '', destIp: '', protocol: '', port: '', action: '' },
  { sourceIp: '', destIp: '', protocol: '', port: '', action: '' },
  { sourceIp: '', destIp: '', protocol: '', port: '', action: '' },
];

export function PbqFirewallConfig({
  question,
  mode,
  answer,
  isChecked,
  onChangeAnswer,
  onCheckAnswer,
}: PbqFirewallConfigProps) {
  const rules =
    answer?.rules?.length === question.correctRules.length ? answer.rules : EMPTY_RULES;
  const [enlargeDiagram, setEnlargeDiagram] = useState(false);
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;

  function updateRule(rowIdx: number, field: keyof FirewallRuleEntry, value: string) {
    if (showFeedback) return;
    const next = rules.map((r, i) => (i === rowIdx ? { ...r, [field]: value } : r));
    onChangeAnswer(next);
  }

  const anyStarted = rules.some(
    (r) => r.sourceIp || r.destIp || r.protocol || r.port || r.action
  );

  return (
    <div className="max-w-5xl mx-auto">
      <PbqHeader
        subtitle="Reference the network topology diagram to configure the stateful firewall rules."
        disabled={showFeedback}
        onReset={() => onChangeAnswer(EMPTY_RULES.map((r) => ({ ...r })))}
      />

      <p className="text-sm sm:text-base font-medium text-[#1A1F24] mb-2">{question.prompt}</p>
      <ul className="list-disc pl-6 space-y-1 text-sm text-[#1A1F24] mb-5">
        {question.requirements.map((req, idx) => (
          <li key={idx}>{req}</li>
        ))}
      </ul>

      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#52606D]">
            Network Topology Exhibit
          </span>
          <button
            type="button"
            onClick={() => setEnlargeDiagram(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#005A9C] hover:underline"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Enlarge Exhibit</span>
          </button>
        </div>
        <div className="max-w-2xl">
          <NetworkTopologySvg
            dmzNodes={question.topology.dmzNodes}
            internalNodes={question.topology.internalNodes}
          />
        </div>
      </div>

      {/* Stateful Firewall Rules Table */}
      <div className="overflow-x-auto rounded-md border border-[#C5D1DC]">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-[#E8EEF3] text-[#003E6B] text-xs font-bold uppercase border-b border-[#C5D1DC]">
              <th className="px-3 py-2.5 w-16">Rule #</th>
              <th className="px-3 py-2.5">Source IP</th>
              <th className="px-3 py-2.5">Destination IP</th>
              <th className="px-3 py-2.5 w-28">Protocol</th>
              <th className="px-3 py-2.5 w-28">Port #</th>
              <th className="px-3 py-2.5 w-28">Allow / Block</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-sm">
            {rules.map((rule, idx) => {
              const rowOk = grade?.subResults?.[`row-${idx}`];
              const rowBg = showFeedback
                ? rowOk
                  ? 'bg-[#DCFCE7]/50'
                  : 'bg-[#FEE2E2]/50'
                : 'bg-white';

              return (
                <tr key={idx} className={rowBg}>
                  <td className="px-3 py-2.5 font-bold text-[#003E6B]">{idx + 1}</td>
                  <td className="px-2 py-2">
                    <select
                      aria-label={`Rule ${idx + 1} Source IP`}
                      disabled={showFeedback}
                      value={rule.sourceIp}
                      onChange={(e) => updateRule(idx, 'sourceIp', e.target.value)}
                      className="w-full rounded border border-[#94A3B8] bg-white px-2 py-1.5 font-mono text-xs sm:text-sm"
                    >
                      <option value="">-- Select --</option>
                      {question.ipChoices.map((ip) => (
                        <option key={ip} value={ip}>
                          {ip}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select
                      aria-label={`Rule ${idx + 1} Destination IP`}
                      disabled={showFeedback}
                      value={rule.destIp}
                      onChange={(e) => updateRule(idx, 'destIp', e.target.value)}
                      className="w-full rounded border border-[#94A3B8] bg-white px-2 py-1.5 font-mono text-xs sm:text-sm"
                    >
                      <option value="">-- Select --</option>
                      {question.ipChoices.map((ip) => (
                        <option key={ip} value={ip}>
                          {ip}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select
                      aria-label={`Rule ${idx + 1} Protocol`}
                      disabled={showFeedback}
                      value={rule.protocol}
                      onChange={(e) => updateRule(idx, 'protocol', e.target.value)}
                      className="w-full rounded border border-[#94A3B8] bg-white px-2 py-1.5 font-mono text-xs sm:text-sm"
                    >
                      <option value="">--</option>
                      {question.protocolChoices.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select
                      aria-label={`Rule ${idx + 1} Port`}
                      disabled={showFeedback}
                      value={rule.port}
                      onChange={(e) => updateRule(idx, 'port', e.target.value)}
                      className="w-full rounded border border-[#94A3B8] bg-white px-2 py-1.5 font-mono text-xs sm:text-sm"
                    >
                      <option value="">--</option>
                      {question.portChoices.map((port) => (
                        <option key={port} value={port}>
                          {port}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select
                      aria-label={`Rule ${idx + 1} Action`}
                      disabled={showFeedback}
                      value={rule.action}
                      onChange={(e) => updateRule(idx, 'action', e.target.value)}
                      className="w-full rounded border border-[#94A3B8] bg-white px-2 py-1.5 text-xs sm:text-sm font-medium"
                    >
                      <option value="">--</option>
                      {question.actionChoices.map((act) => (
                        <option key={act} value={act}>
                          {act}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {mode === 'practice' && !showFeedback && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onCheckAnswer}
            disabled={!anyStarted}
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
          items={question.correctRules.map((r, i) => ({
            label: question.requirements[i] ?? `Rule ${i + 1}`,
            expected: `${r.sourceIp} -> ${r.destIp} (${r.protocol}/${r.port}) [${r.action}]`,
            explanation: r.explanation,
          }))}
        />
      )}

      {enlargeDiagram && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setEnlargeDiagram(false)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-[#003E6B]">Network Topology Exhibit</h3>
              <button
                type="button"
                onClick={() => setEnlargeDiagram(false)}
                className="p-1.5 rounded hover:bg-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <NetworkTopologySvg
              dmzNodes={question.topology.dmzNodes}
              internalNodes={question.topology.internalNodes}
            />
          </div>
        </div>
      )}
    </div>
  );
}
