import type { Category, ExamResult, Profile, Question } from './core.js';

// Practice target for each part of the practice exam. The NC Driver Handbook
// says each license test must be passed separately but doesn't list a passing
// score, so this is a study target, not an official cutoff. Change it here
// and every screen follows.
export const PASS_MARK = 0.8;

// How many of a topic's most recent quiz answers count toward readiness.
export const RECENT_ANSWERS = 20;
// Fewer answers than this and the topic is "Not started".
export const MIN_ANSWERS = 5;

export type ReadinessStatus = 'ready' | 'almost' | 'practice' | 'new';
export type TopicReadiness = {
  category: Category;
  answered: number;
  recentCorrect: number;
  recentTotal: number;
  accuracy: number;
  seen: number;
  total: number;
  status: ReadinessStatus;
};

export const STATUS_LABELS: Record<ReadinessStatus, string> = {
  ready: 'Ready',
  almost: 'Almost there',
  practice: 'Keep practicing',
  new: 'Not started'
};

export function passed([correct, total]: [number, number]) {
  return total > 0 && correct / total >= PASS_MARK;
}

// Scores a finished exam by part, the way the real knowledge and sign tests
// are scored separately.
export function scoreExam(answers: { q: Question; correct: boolean }[], at = Date.now()): ExamResult {
  const part = (signs: boolean): [number, number] => {
    const pool = answers.filter(a => (a.q.category === 'signs') === signs);
    return [pool.filter(a => a.correct).length, pool.length];
  };
  return { at, knowledge: part(false), signs: part(true) };
}

export function topicReadiness(profile: Profile, bank: Question[], category: Category): TopicReadiness {
  const pool = bank.filter(q => q.category === category);
  const inTopic = new Set(pool.map(q => q.id));
  const answers = profile.history.filter(a => a.method !== 'flashcard' && inTopic.has(a.id));
  const recent = answers.slice(-RECENT_ANSWERS);
  const recentCorrect = recent.filter(a => a.correct).length;
  const accuracy = recent.length ? recentCorrect / recent.length : 0;
  const seen = pool.filter(q => profile.cards[q.id]).length;
  const coverage = pool.length ? seen / pool.length : 0;
  let status: ReadinessStatus;
  if (answers.length < MIN_ANSWERS) status = 'new';
  else if (accuracy >= PASS_MARK + 0.05 && recent.length >= 10 && coverage >= 0.5) status = 'ready';
  else if (accuracy >= PASS_MARK - 0.1) status = 'almost';
  else status = 'practice';
  return {
    category,
    answered: answers.length,
    recentCorrect,
    recentTotal: recent.length,
    accuracy,
    seen,
    total: pool.length,
    status
  };
}

export type Verdict = { level: 'ready' | 'close' | 'building' | 'start'; focus: Category[] };

// One overall answer to "Am I ready?": every topic ready and the latest
// practice exam passed on both parts.
export function verdict(topics: TopicReadiness[], exams: ExamResult[] = []): Verdict {
  const latest = exams[exams.length - 1];
  const focus = topics
    .filter(t => t.status !== 'ready')
    .sort((a, b) => a.accuracy - b.accuracy)
    .map(t => t.category);
  if (topics.every(t => t.status === 'new') && !latest) return { level: 'start', focus };
  const examPassed = Boolean(latest && passed(latest.knowledge) && passed(latest.signs));
  if (!focus.length && examPassed) return { level: 'ready', focus };
  if (topics.every(t => t.status === 'ready' || t.status === 'almost')) return { level: 'close', focus };
  return { level: 'building', focus };
}
