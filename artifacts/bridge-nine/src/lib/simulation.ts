export type AnswerRecord = {
  selected: string;
  points: number;
  tipUsed: boolean;
  correct: boolean;
};

type AnswerableQuestion = {
  correct: string;
  options: ReadonlyArray<{ id: string }>;
};

/** Points are stored as integer half-points to avoid rounding errors. */
export function confirmDecision(
  answers: Array<AnswerRecord | null>,
  questionIndex: number,
  selected: string | null,
  question: AnswerableQuestion,
  tipUsed: boolean,
): Array<AnswerRecord | null> {
  if (
    !Number.isInteger(questionIndex) ||
    questionIndex < 0 ||
    questionIndex >= answers.length ||
    answers[questionIndex] ||
    !selected ||
    !question.options.some(option => option.id === selected)
  ) return answers;

  const correct = selected === question.correct;
  return answers.map((answer, index) => index === questionIndex
    ? { selected, points: correct ? (tipUsed ? 1 : 2) : 0, tipUsed, correct }
    : answer);
}

export function scoreUnits(answers: ReadonlyArray<AnswerRecord | null>): number {
  return answers.reduce((sum, answer) => sum + (answer?.points ?? 0), 0);
}

export function formatScore(units: number): string {
  return String(units / 2);
}

export function scoreBand(units: number): 'preparation' | 'on-track' | 'prepared' {
  return units <= 7 ? 'preparation' : units <= 11 ? 'on-track' : 'prepared';
}

export function needsReloadWarning(stage: string): boolean {
  return stage === 'question' || stage === 'results';
}
