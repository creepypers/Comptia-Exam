import type { ExamMode, Question, UserAnswer } from '../../types/exam';
import { McqView } from './McqView';
import { PbqBucket } from './pbq/PbqBucket';
import { PbqFirewallConfig } from './pbq/PbqFirewallConfig';
import { PbqFirewallFlow } from './pbq/PbqFirewallFlow';
import { PbqMatching } from './pbq/PbqMatching';
import { PbqOrdering } from './pbq/PbqOrdering';

interface QuestionRendererProps {
  question: Question;
  mode: ExamMode;
  answer: UserAnswer | undefined;
  struckLetters: string[];
  isChecked: boolean;
  onChangeAnswer: (answer: UserAnswer) => void;
  onToggleStrike: (letter: string) => void;
  onCheckAnswer: () => void;
}

export function QuestionRenderer({
  question,
  mode,
  answer,
  struckLetters,
  isChecked,
  onChangeAnswer,
  onToggleStrike,
  onCheckAnswer,
}: QuestionRendererProps) {
  switch (question.kind) {
    case 'mcq':
      return (
        <McqView
          question={question}
          mode={mode}
          answer={answer?.kind === 'mcq' ? answer : undefined}
          struckLetters={struckLetters}
          isChecked={isChecked}
          onChangeAnswer={(selected) => onChangeAnswer({ kind: 'mcq', selected })}
          onToggleStrike={onToggleStrike}
          onCheckAnswer={onCheckAnswer}
        />
      );
    case 'pbq-matching':
      return (
        <PbqMatching
          question={question}
          mode={mode}
          answer={answer?.kind === 'pbq-matching' ? answer : undefined}
          isChecked={isChecked}
          onChangeAnswer={(assignments) => onChangeAnswer({ kind: 'pbq-matching', assignments })}
          onCheckAnswer={onCheckAnswer}
        />
      );
    case 'pbq-bucket':
      return (
        <PbqBucket
          question={question}
          mode={mode}
          answer={answer?.kind === 'pbq-bucket' ? answer : undefined}
          isChecked={isChecked}
          onChangeAnswer={(buckets) => onChangeAnswer({ kind: 'pbq-bucket', buckets })}
          onCheckAnswer={onCheckAnswer}
        />
      );
    case 'pbq-ordering':
      return (
        <PbqOrdering
          question={question}
          mode={mode}
          answer={answer?.kind === 'pbq-ordering' ? answer : undefined}
          isChecked={isChecked}
          onChangeAnswer={(order) => onChangeAnswer({ kind: 'pbq-ordering', order })}
          onCheckAnswer={onCheckAnswer}
        />
      );
    case 'pbq-firewall-config':
      return (
        <PbqFirewallConfig
          question={question}
          mode={mode}
          answer={answer?.kind === 'pbq-firewall-config' ? answer : undefined}
          isChecked={isChecked}
          onChangeAnswer={(rules) => onChangeAnswer({ kind: 'pbq-firewall-config', rules })}
          onCheckAnswer={onCheckAnswer}
        />
      );
    case 'pbq-firewall-flow':
      return (
        <PbqFirewallFlow
          question={question}
          mode={mode}
          answer={answer?.kind === 'pbq-firewall-flow' ? answer : undefined}
          isChecked={isChecked}
          onChangeAnswer={(decisions) => onChangeAnswer({ kind: 'pbq-firewall-flow', decisions })}
          onCheckAnswer={onCheckAnswer}
        />
      );
  }
}
