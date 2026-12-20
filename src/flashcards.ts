import { schedule, shuffle } from './core.js';
import type { Profile, Question, Rating } from './core.js';

export type FlashScope = 'all' | 'due' | 'missed';
export type FlashRun = {
  scope: FlashScope;
  deck: Question[];
  index: number;
  revealed: boolean;
  recognized: number;
  missed: number;
};

// Use the existing sign-name cards so flashcards and quizzes share review dates.
export function signFlashDeck(
  bank: Question[],
  profile: Profile,
  now: number,
  scope: FlashScope,
  random = Math.random
): Question[] {
  const signs = bank.filter(q => q.sign && q.signSkill === 'name');
  if (scope === 'missed') {
    const latest = new Map<string, boolean>();
    for (const attempt of profile.history) latest.set(attempt.id, attempt.correct);
    return shuffle(
      signs.filter(q => latest.get(q.id) === false),
      random
    );
  }
  const due = shuffle(
    signs.filter(q => profile.cards[q.id] && profile.cards[q.id].due <= now),
    random
  );
  if (scope === 'due') return due;
  const fresh = shuffle(
    signs.filter(q => !profile.cards[q.id]),
    random
  );
  const later = shuffle(
    signs.filter(q => profile.cards[q.id] && profile.cards[q.id].due > now),
    random
  );
  return [...due, ...fresh, ...later];
}

export function gradeSignFlash(profile: Profile, q: Question, rating: Rating, now = Date.now()): Profile {
  if (q.signSkill !== 'name') throw new Error('Expected a sign-name card');
  const correct = rating !== 'again';
  return {
    ...profile,
    cards: { ...profile.cards, [q.id]: schedule(profile.cards[q.id], correct, rating, now) },
    history: [...profile.history, { id: q.id, at: now, correct, xp: correct ? 10 : 0, method: 'flashcard' }]
  };
}
