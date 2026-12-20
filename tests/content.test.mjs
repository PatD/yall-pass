import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, STUDY_BANK, SIGN_DESCRIPTIONS } from '../dist/bank.js';
import { extraReferences } from '../dist/references.js';

const card = id => {
  const q = BANK.find(q => q.id === id);
  assert.ok(q, id);
  return q;
};

test('current NC speed rule distinguishes centerlines from other markings', () => {
  assert.match(card('rules-2').prompt, /centerline/);
  assert.equal(card('rules-2').answer, '25 mph');
  assert.match(card('rules-2').explanation, /20-141/);
  assert.match(extraReferences(card('rules-2'))[0].url, /SL2026-46/);
});

test('Move Over, school bus and bicycle exceptions retain their conditions', () => {
  assert.match(card('sharing-2').explanation, /cannot change safely/);
  assert.match(card('coverage-move-over-fallback').answer, /ready to stop/);
  assert.match(card('coverage-bus-center-four').explanation, /center left-turn lane/);
  assert.match(card('sharing-17').prompt, /no median or center turn lane/);
  assert.match(card('coverage-bike-no-pass').explanation, /four feet/);
  assert.match(extraReferences(card('coverage-bike-no-pass'))[0].url, /20-150/);
});

test('permit documentation and sign feedback include current guidance', () => {
  assert.match(card('coverage-eligibility-certificate').answer, /eliminated/);
  assert.match(extraReferences(card('coverage-eligibility-certificate'))[0].url, /teen-drivers/);
  for (const q of BANK.filter(q => q.signSkill === 'name' || q.signSkill === 'meaning')) {
    assert.ok(SIGN_DESCRIPTIONS[q.sign], q.id);
    assert.ok(q.explanation.includes(SIGN_DESCRIPTIONS[q.sign]), q.id);
  }
  for (const sign of ['school-crossing', 'divided-ends', 'keep-right', 'no-stop-tracks']) {
    assert.ok(STUDY_BANK.some(q => q.id === 'sign-name-' + sign));
  }
});

test('sign image sizes are up to date', async () => {
  const { SIGN_SIZES } = await import('../dist/sign-sizes.js');
  const { readSignSizes } = await import('../scripts/sign-sizes.mjs');
  assert.deepEqual(SIGN_SIZES, await readSignSizes(), 'run: node scripts/sign-sizes.mjs');
  for (const q of BANK.filter(q => q.sign)) assert.ok(SIGN_SIZES[q.sign], 'no image size for sign ' + q.sign);
});
