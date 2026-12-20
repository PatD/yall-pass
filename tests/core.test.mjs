import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BANK, STUDY_BANK, CATEGORIES } from '../dist/bank.js';
import { DAY, emptyProfile, schedule, selectCards, presentQuestion, shuffle, streak, longestStreak, validProfile, migrateAwards } from '../dist/core.js';
const now = new Date(2026, 11, 19, 12).getTime();
const ids = new Set(BANK.map(q=>q.id));

test('bank has unique IDs, four distinct choices, references and sign images', () => {
  assert.equal(ids.size, BANK.length);
  for (const q of BANK) {
    assert.ok(q.choices.length === 4 && new Set(q.choices).size === 4, q.id);
    assert.ok(q.choices.includes(q.answer), q.id);
    assert.ok(q.explanation && q.page >= 1 && q.page <= 106, q.id);
    assert.ok(CATEGORIES[q.category], q.id);
    if (q.sign) assert.ok(existsSync('dist/signs/'+q.sign+'.png'), q.id);
  }
  for (const category of Object.keys(CATEGORIES)) assert.ok(BANK.some(q=>q.category===category));
});
test('learning steps graduate to increasing intervals', () => {
  const first = schedule(undefined,true,'good',now);
  assert.equal(first.due,now+600000);
  const second = schedule(first,true,'good',first.due);
  assert.equal(second.interval,1);
  const third = schedule(second,true,'good',second.due);
  assert.ok(third.interval > second.interval);
  const miss = schedule(third,false,'good',third.due);
  assert.equal(miss.due,third.due+60000);
  assert.equal(miss.repetitions,0);
  assert.equal(miss.lapses,1);
  assert.equal(miss.correct,3);
});
test('early correct practice does not inflate the interval', () => {
  const first=schedule(undefined,true,'easy',now);
  const early=schedule(first,true,'easy',now+1000);
  assert.equal(early.due,first.due);
  assert.equal(early.interval,first.interval);
  assert.equal(early.seen,2);
});
test('hard and easy ratings affect review timing', () => {
  assert.equal(schedule(undefined,true,'hard',now).due,now+600000);
  assert.ok(schedule(undefined,true,'easy',now).interval>=4);
  const card={due:now,interval:10,ease:2.5,repetitions:3,lapses:0,seen:3,correct:3,last:now-DAY};
  assert.ok(schedule(card,true,'hard',now).interval < schedule(card,true,'good',now).interval);
});
test('daily selection prioritizes due cards and excludes future reviews', () => {
  const profile=emptyProfile(now);
  const due=BANK[0], future=BANK[1];
  profile.cards[due.id]=schedule(undefined,false,'again',now-120000);
  profile.cards[future.id]=schedule(undefined,true,'easy',now);
  const selected=selectCards(BANK,profile,now,10);
  assert.equal(selected[0].id,due.id);
  assert.ok(!selected.some(q=>q.id===future.id));
  assert.ok(selectCards([future],profile,now,10,undefined,true).length===1);
  assert.equal(selectCards([future],profile,now,10).length,0);
});
test('topic selection stays in the topic and does not repeat cards', () => {
  const selected=selectCards(BANK,emptyProfile(now),now,10,'signs',true);
  assert.equal(new Set(selected.map(q=>q.id)).size,10);
  assert.ok(selected.every(q=>q.category==='signs'));
  assert.deepEqual(shuffle([1,2,3],()=>0),[2,3,1]);
});
test('streaks use local calendar days and badges can retain longest streak', () => {
  const history=[0,1,2,5].map(n=>{const d=new Date(now);d.setDate(d.getDate()-n);return {id:BANK[0].id,at:d.getTime(),correct:true,xp:10};});
  assert.equal(streak(history,now),3);
  assert.equal(longestStreak(history),3);
  assert.equal(streak(history,now+4*DAY),0);
});
test('backups validate known cards and reject malformed data', () => {
  const p=emptyProfile(now);
  p.cards[BANK[0].id]=schedule(undefined,true,'good',now);
  assert.ok(validProfile(p,ids));
  assert.ok(!validProfile({...p,version:2},ids));
  assert.ok(!validProfile({...p,cards:{unknown:p.cards[BANK[0].id]}},ids));
  assert.ok(!validProfile({...p,history:[{id:BANK[0].id,at:NaN,correct:true,xp:10}]},ids));
});
test('default study excludes shape and color, and sign rounds favor names', () => {
  assert.ok(STUDY_BANK.every(q=>q.signSkill!=='shape' && q.signSkill!=='color'));
  const round=selectCards(STUDY_BANK,emptyProfile(now),now,10,'signs');
  assert.ok(round.filter(q=>q.signSkill==='name').length>=8);
  assert.equal(new Set(round.map(q=>q.sign)).size,round.length);
  const old=emptyProfile(now);
  for (const q of STUDY_BANK.filter(q=>q.signSkill==='meaning')) old.cards[q.id]=schedule(undefined,false,'again',now-120000);
  const resumed=selectCards(STUDY_BANK,old,now,10,'signs',true);
  assert.ok(resumed.filter(q=>q.signSkill==='name').length>=8);
});
test('question wording rotates through variants while retaining its review ID', () => {
  const q=STUDY_BANK.find(q=>q.variants?.length===2);
  const p=emptyProfile(now);
  assert.equal(presentQuestion(q,p).prompt,q.prompt);
  p.cards[q.id]=schedule(undefined,true,'good',now);
  assert.equal(presentQuestion(q,p).prompt,q.variants[0]);
  p.cards[q.id].seen=2;
  assert.equal(presentQuestion(q,p).prompt,q.variants[1]);
  assert.equal(presentQuestion(q,p).id,q.id);
  p.cards[q.id].seen=3;
  assert.equal(presentQuestion(q,p).prompt,q.prompt);
});
test('expanded bank provides three wordings per study card', () => {
  assert.ok(STUDY_BANK.length>=200);
  for (const q of STUDY_BANK) assert.equal(new Set([q.prompt,...(q.variants||[])]).size,3,q.id);
});
test('related cards stay apart when a round has other choices', () => {
  const a=BANK.find(q=>q.id==='rules-6');
  const b=BANK.find(q=>q.id==='scenario-rules-curve-entry');
  const c=BANK.find(q=>q.id==='rules-7');
  const round=selectCards([a,b,c],emptyProfile(now),now,2);
  assert.ok(round.includes(c));
  assert.ok(!(round.includes(a) && round.includes(b)));
});

test('renamed badges carry over from old saves', () => {
  const old = { ...emptyProfile(now), awards: ['First drive', 'Sign scout', 'Road captain', 'Full map', 'On a roll', 'Cranked up'] };
  assert.deepEqual(migrateAwards(old).awards, ['Cranked up', 'Sign scout', 'Blue Ridge boss', 'Murphy to Manteo', 'Hot streak']);
  const none = emptyProfile(now);
  assert.equal(migrateAwards(none), none);
});
