import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, STUDY_BANK } from '../dist/bank.js';
import { emptyProfile, validProfile } from '../dist/core.js';
import { PASS_MARK, passed, scoreExam, topicReadiness, verdict } from '../dist/readiness.js';

const ids = new Set(BANK.map(q => q.id));
const answer = (profile, q, correct, at) => {
  profile.history.push({ id: q.id, at, correct, xp: correct ? 10 : 0 });
  profile.cards[q.id] = {
    due: at,
    interval: 1,
    ease: 2.5,
    repetitions: 1,
    lapses: 0,
    seen: 1,
    correct: +correct,
    last: at
  };
};

test('practice exams are scored by part against the pass mark', () => {
  const signs = STUDY_BANK.filter(q => q.category === 'signs').slice(0, 10);
  const rules = STUDY_BANK.filter(q => q.category !== 'signs').slice(0, 25);
  const answers = [...rules.map((q, i) => ({ q, correct: i < 20 })), ...signs.map((q, i) => ({ q, correct: i < 7 }))];
  const result = scoreExam(answers, 1);
  assert.deepEqual(result.knowledge, [20, 25]);
  assert.deepEqual(result.signs, [7, 10]);
  assert.equal(passed(result.knowledge), 20 / 25 >= PASS_MARK);
  assert.equal(passed(result.signs), false);
  assert.equal(passed([0, 0]), false);
});

test('topic readiness moves from not started to ready with recent correct answers', () => {
  const profile = emptyProfile(0);
  assert.equal(topicReadiness(profile, STUDY_BANK, 'rules').status, 'new');
  const pool = STUDY_BANK.filter(q => q.category === 'rules');
  pool.forEach((q, i) => answer(profile, q, true, i + 1));
  const ready = topicReadiness(profile, STUDY_BANK, 'rules');
  assert.equal(ready.status, 'ready');
  assert.equal(ready.recentTotal, 20);
  pool.slice(0, 12).forEach((q, i) => answer(profile, q, false, 1000 + i));
  assert.equal(topicReadiness(profile, STUDY_BANK, 'rules').status, 'practice');
});

test('the overall verdict needs every topic ready and a passed practice exam', () => {
  const topic = status => ({ category: 'rules', status, accuracy: 0.9 });
  const pass = { at: 1, knowledge: [23, 25], signs: [9, 10] };
  assert.equal(verdict([topic('new')]).level, 'start');
  assert.equal(verdict([topic('ready')]).level, 'close');
  assert.equal(verdict([topic('ready')], [pass]).level, 'ready');
  assert.equal(verdict([topic('practice'), topic('ready')], [pass]).level, 'building');
});

test('saved exam results are validated when progress is loaded or imported', () => {
  const profile = { ...emptyProfile(0), exams: [{ at: 1, knowledge: [20, 25], signs: [9, 10] }] };
  assert.ok(validProfile(profile, ids));
  assert.ok(!validProfile({ ...profile, exams: [{ at: 1, knowledge: [30, 25], signs: [9, 10] }] }, ids));
  assert.ok(!validProfile({ ...profile, exams: 'nope' }, ids));
});
