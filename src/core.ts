export type Category = 'signs' | 'signals' | 'rules' | 'safety' | 'sharing' | 'license';
export type Question = {
  id: string;
  category: Category;
  prompt: string;
  variants?: string[];
  answer: string;
  choices: string[];
  explanation: string;
  page: number;
  sign?: string;
  family?: string;
  signSkill?: 'name' | 'meaning' | 'shape' | 'color';
};
export type Card = {
  due: number;
  interval: number;
  ease: number;
  repetitions: number;
  lapses: number;
  seen: number;
  correct: number;
  last: number;
};
export type Attempt = { id: string; at: number; correct: boolean; xp: number; method?: 'flashcard' };
// A finished practice exam: [correct, total] for each part.
export type ExamResult = { at: number; knowledge: [number, number]; signs: [number, number] };
export type Profile = {
  version: 1;
  cards: Record<string, Card>;
  history: Attempt[];
  created: number;
  awards?: string[];
  exams?: ExamResult[];
};
export type Rating = 'again' | 'hard' | 'good' | 'easy';
export const DAY = 86400000;
export const emptyProfile = (now = Date.now()): Profile => ({ version: 1, cards: {}, history: [], created: now });

// A two-stage learning queue followed by an ease-adjusted interval.
export function schedule(previous: Card | undefined, correct: boolean, rating: Rating, now = Date.now()): Card {
  const old = previous ?? { due: now, interval: 0, ease: 2.5, repetitions: 0, lapses: 0, seen: 0, correct: 0, last: 0 };
  const base = { ...old, seen: old.seen + 1, correct: old.correct + Number(correct), last: now };
  if (!correct || rating === 'again') {
    return {
      ...base,
      due: now + 60000,
      interval: 0,
      repetitions: 0,
      ease: Math.max(1.3, old.ease - 0.2),
      lapses: old.lapses + 1
    };
  }
  // A correct answer in optional early practice keeps the existing review date.
  if (previous && previous.due > now) return base;
  if (rating === 'hard') {
    const interval = old.repetitions >= 2 ? Math.max(1, Math.round(old.interval * 1.2)) : 0;
    return {
      ...base,
      due: now + (interval ? interval * DAY : 600000),
      interval,
      repetitions: old.repetitions,
      ease: Math.max(1.3, old.ease - 0.15)
    };
  }
  if (old.repetitions === 0 && rating === 'good') {
    return { ...base, due: now + 600000, interval: 0, repetitions: 1 };
  }
  const interval =
    rating === 'easy'
      ? Math.max(4, Math.round(Math.max(1, old.interval) * (old.ease + 0.3) * 1.3))
      : old.repetitions === 1
        ? 1
        : Math.max(1, Math.round(old.interval * old.ease));
  return {
    ...base,
    interval,
    due: now + interval * DAY,
    repetitions: old.repetitions + 1,
    ease: Math.min(3, old.ease + (rating === 'easy' ? 0.15 : 0))
  };
}
export function shuffle<T>(items: T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function selectCards(
  bank: Question[],
  profile: Profile,
  now: number,
  limit: number,
  category?: Category,
  allowEarly = false
): Question[] {
  const pool = bank.filter(q => !category || q.category === category);
  const due = pool
    .filter(q => profile.cards[q.id] && profile.cards[q.id].due <= now)
    .sort((a, b) => profile.cards[a.id].due - profile.cards[b.id].due);
  const fresh = shuffle(pool.filter(q => !profile.cards[q.id]));
  // Give sign names more opportunities when introducing new material.
  const weighted = fresh
    .map(q => ({ q, order: Math.pow(Math.random(), 1 / (q.signSkill === 'name' ? 4 : 1)) }))
    .sort((a, b) => b.order - a.order)
    .map(x => x.q);
  const upcoming = allowEarly
    ? pool
        .filter(q => profile.cards[q.id] && profile.cards[q.id].due > now)
        .sort((a, b) => profile.cards[a.id].last - profile.cards[b.id].last)
    : [];
  // Focused practice can include early reviews when the due and new queues are exhausted.
  let ordered = [...due, ...weighted, ...upcoming];
  if (category === 'signs') {
    const priority = [...due, ...fresh, ...upcoming];
    const names = priority.filter(q => q.signSkill === 'name');
    const others = priority.filter(q => q.signSkill !== 'name');
    ordered = [];
    while (names.length || others.length) {
      ordered.push(...names.splice(0, 4), ...others.splice(0, 1));
    }
  }
  const selected: Question[] = [];
  const signs = new Set<string>();
  const families = new Set<string>();
  for (const q of ordered) {
    const family = q.family || q.id;
    if ((q.sign && signs.has(q.sign)) || families.has(family)) continue;
    selected.push(q);
    families.add(family);
    if (q.sign) signs.add(q.sign);
    if (selected.length === limit) return selected;
  }
  return selected.concat(ordered.filter(q => !selected.includes(q))).slice(0, limit);
}
export function presentQuestion(q: Question, profile: Profile): Question {
  const prompts = [q.prompt, ...(q.variants || [])];
  return { ...q, prompt: prompts[(profile.cards[q.id]?.seen || 0) % prompts.length] };
}
export function longestStreak(history: Attempt[]): number {
  const days = new Set(history.map(a => dayKey(a.at)));
  const starts = history
    .map(a => new Date(a.at))
    .map(d => {
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    });
  let best = 0;
  for (const at of new Set(starts)) {
    const d = new Date(at);
    d.setDate(d.getDate() - 1);
    if (!days.has(dayKey(d.getTime()))) {
      d.setDate(d.getDate() + 1);
      let length = 0;
      while (days.has(dayKey(d.getTime()))) {
        length++;
        d.setDate(d.getDate() + 1);
      }
      best = Math.max(best, length);
    }
  }
  return best;
}
export function dayKey(at: number): string {
  const d = new Date(at);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
}
export function streak(history: Attempt[], now = Date.now()): number {
  const days = new Set(history.map(a => dayKey(a.at)));
  const d = new Date(now);
  if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d.getTime()))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function validProfile(value: unknown, ids: Set<string>): value is Profile {
  if (!value || typeof value !== 'object') return false;
  const p = value as Profile;
  if (
    p.version !== 1 ||
    !Number.isFinite(p.created) ||
    !p.cards ||
    typeof p.cards !== 'object' ||
    Array.isArray(p.cards) ||
    !Array.isArray(p.history)
  )
    return false;
  if (p.awards !== undefined && (!Array.isArray(p.awards) || !p.awards.every(a => typeof a === 'string'))) return false;
  const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const part = (x: unknown) =>
    Array.isArray(x) && x.length === 2 && x.every(finite) && (x[0] as number) <= (x[1] as number);
  if (
    p.exams !== undefined &&
    (!Array.isArray(p.exams) || !p.exams.every(e => e && finite(e.at) && part(e.knowledge) && part(e.signs)))
  )
    return false;
  if (
    !Object.entries(p.cards).every(
      ([id, c]) =>
        ids.has(id) &&
        c &&
        [c.due, c.interval, c.ease, c.repetitions, c.lapses, c.seen, c.correct, c.last].every(finite) &&
        c.correct <= c.seen
    )
  )
    return false;
  return p.history.every(
    a =>
      a &&
      ids.has(a.id) &&
      finite(a.at) &&
      typeof a.correct === 'boolean' &&
      finite(a.xp) &&
      (a.method === undefined || a.method === 'flashcard')
  );
}
