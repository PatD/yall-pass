import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDY_BANK } from '../dist/bank.js';
import { emptyProfile, DAY, validProfile } from '../dist/core.js';
import { signFlashDeck, gradeSignFlash } from '../dist/flashcards.js';

const now = 1_800_000_000_000;
const names = STUDY_BANK.filter(q => q.signSkill === 'name');
const ids = new Set(STUDY_BANK.map(q => q.id));

test('sign decks contain unique names and filter due and missed cards', () => {
  let p = emptyProfile(now);
  assert.equal(signFlashDeck(STUDY_BANK, p, now, 'all').length, names.length);
  assert.equal(signFlashDeck(STUDY_BANK, p, now, 'due').length, 0);
  p = gradeSignFlash(p, names[0], 'again', now);
  p = gradeSignFlash(p, names[1], 'easy', now);
  assert.deepEqual(
    signFlashDeck(STUDY_BANK, p, now, 'missed').map(q => q.id),
    [names[0].id]
  );
  assert.deepEqual(
    signFlashDeck(STUDY_BANK, p, now + 60000, 'due').map(q => q.id),
    [names[0].id]
  );
  p = gradeSignFlash(p, names[0], 'good', now + 60000);
  assert.equal(signFlashDeck(STUDY_BANK, p, now + 60000, 'missed').length, 0);
  assert.ok(validProfile(p, ids));
});

test('flashcard ratings share schedules and keep self-ratings identifiable', () => {
  const p = gradeSignFlash(emptyProfile(now), names[0], 'easy', now);
  assert.ok(p.cards[names[0].id].due >= now + DAY);
  assert.equal(p.history[0].method, 'flashcard');
  assert.equal(p.history[0].correct, true);
  const early = gradeSignFlash(p, names[0], 'good', now + 1000);
  assert.equal(early.cards[names[0].id].due, p.cards[names[0].id].due);
  assert.throws(() =>
    gradeSignFlash(
      p,
      STUDY_BANK.find(q => q.category !== 'signs'),
      'good',
      now
    )
  );
});
