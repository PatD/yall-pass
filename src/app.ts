import { BANK, STUDY_BANK, CATEGORIES, HANDBOOK, SIGN_DESCRIPTIONS } from './bank.js';
import { icon } from './icons.js';
import { SIGN_SIZES } from './sign-sizes.js';
import { confetti, confettiFrom, floatText, countUp, toast, carSvg } from './fx.js';
import { extraReferences } from './references.js';
import { PASS_MARK, STATUS_LABELS, passed, scoreExam, topicReadiness, verdict } from './readiness.js';
import type { TopicReadiness } from './readiness.js';
import { signFlashDeck, gradeSignFlash } from './flashcards.js';
import type { FlashRun, FlashScope } from './flashcards.js';
import {
  emptyProfile,
  schedule,
  shuffle,
  selectCards,
  presentQuestion,
  streak,
  longestStreak,
  dayKey,
  validProfile
} from './core.js';
import type { Category, Question, Profile, Rating } from './core.js';

type Page = 'dashboard' | 'play' | 'ready' | 'progress' | 'settings' | 'quiz' | 'results' | 'flashcards';
type Mode = 'daily' | 'signs' | 'details' | 'topic' | 'exam' | 'free';
type Run = {
  mode: Mode;
  category?: Category;
  label: string;
  questions: Question[];
  index: number;
  choice: string | null;
  rating: Rating;
  options: string[];
  correct: number;
  xp: number;
  chain: number;
  answers: { q: Question; correct: boolean; chosen: string }[];
  examChoices: string[];
};
const categories = Object.keys(CATEGORIES) as Category[];
const ids = new Set(BANK.map(q => q.id));
const storageKey = 'carolina-drive-lab-v1';
let storageAvailable = true;
let profile: Profile = emptyProfile();
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    const parsed: unknown = JSON.parse(saved);
    if (validProfile(parsed, ids)) profile = parsed;
  }
} catch {
  storageAvailable = false;
}
let page: Page = 'dashboard';
let run: Run | null = null;
let flash: FlashRun | null = null;
let notice = '';
const root = document.querySelector<HTMLDivElement>('#app')!;
// Sign images carry their real width and height so the layout doesn't shift
// while they load. CSS still sets the displayed height.
function signImage(sign: string, className = '') {
  const [width, height] = SIGN_SIZES[sign] ?? [180, 180];
  return (
    '<img' +
    (className ? ' class="' + className + '"' : '') +
    ' src="./signs/' +
    sign +
    '.png" width="' +
    width +
    '" height="' +
    height +
    '" alt="' +
    (SIGN_DESCRIPTIONS[sign] || 'Traffic sign illustration') +
    '">'
  );
}
function sourceLinks(q: Question) {
  return (
    '<a href="' +
    HANDBOOK +
    '#page=' +
    (q.page + 2) +
    '" target="_blank" rel="noreferrer">Handbook · p. ' +
    q.page +
    ' ↗</a>' +
    extraReferences(q)
      .map(s => ' · <a href="' + s.url + '" target="_blank" rel="noreferrer">' + s.label + ' ↗</a>')
      .join('')
  );
}
const nav: { page: Page; label: string; icon: string }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: 'home' },
  { page: 'play', label: 'Quick play', icon: 'play' },
  { page: 'ready', label: 'Readiness', icon: 'shield' },
  { page: 'progress', label: 'Progress', icon: 'chart' },
  { page: 'settings', label: 'Settings', icon: 'settings' }
];
type Milestones = { awards: string[]; level: number; goal: boolean };
function milestones(): Milestones {
  const m = metrics();
  return { awards: [...(profile.awards || [])], level: m.level, goal: m.today >= 10 };
}
let lastMilestones: Milestones | null = null;
function save(celebrate = true) {
  profile.awards = [
    ...new Set([
      ...(profile.awards || []),
      ...badges()
        .filter(b => b[3])
        .map(b => b[1])
    ])
  ];
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  const before = lastMilestones,
    now = milestones();
  lastMilestones = now;
  if (!celebrate || !before) return;
  const newBadges = badges().filter(b => b[3] && now.awards.includes(b[1]) && !before.awards.includes(b[1]));
  let delay = 0;
  const later = (fn: () => void) => {
    setTimeout(fn, delay);
    delay += 900;
  };
  for (const [ic, title, desc] of newBadges) later(() => toast('Badge unlocked: ' + title, desc, icon(ic, 24)));
  if (now.level > before.level)
    later(() =>
      toast('Level up! Level ' + now.level, 'You are now a ' + levelName(now.level) + '.', icon('trophy', 24))
    );
  if (now.goal && !before.goal)
    later(() => toast('Daily goal smashed!', '10 answers today. Keep that streak alive.', icon('target', 24)));
}
function metrics() {
  const now = Date.now();
  const total = profile.history.length;
  const quizAttempts = profile.history.filter(a => a.method !== 'flashcard');
  const correct = quizAttempts.filter(a => a.correct).length;
  const xp = profile.history.reduce((n, a) => n + a.xp, 0);
  const due = STUDY_BANK.filter(q => profile.cards[q.id] && profile.cards[q.id].due <= now).length;
  const seen = STUDY_BANK.filter(q => profile.cards[q.id]).length;
  const mastered = STUDY_BANK.filter(q => profile.cards[q.id]?.interval >= 7).length;
  const today = profile.history.filter(a => dayKey(a.at) === dayKey(now)).length;
  return {
    total,
    quizTotal: quizAttempts.length,
    correct,
    xp,
    due,
    seen,
    mastered,
    today,
    accuracy: quizAttempts.length ? Math.round((100 * correct) / quizAttempts.length) : 0,
    streak: streak(profile.history, now),
    level: Math.floor(xp / 150) + 1
  };
}
const levelNames = ['Rookie driver', 'Road explorer', 'Lane navigator', 'Highway pro', 'Road captain'];
function levelName(level: number) {
  return levelNames[Math.min(level - 1, levelNames.length - 1)];
}
function navMarkup() {
  return nav
    .map(
      n =>
        '<a class="nav-item ' +
        (page === n.page || (['quiz', 'results', 'flashcards'].includes(page) && n.page === 'play') ? 'active' : '') +
        '" href="' +
        pageHash(n.page) +
        '" ' +
        (page === n.page ? 'aria-current="page"' : '') +
        '>' +
        icon(n.icon) +
        '<span>' +
        n.label +
        '</span></a>'
    )
    .join('');
}
function shell(content: string, enter = false) {
  const m = metrics();
  const label =
    nav.find(n => n.page === page)?.label ??
    (page === 'flashcards' ? 'Sign flashcards' : page === 'quiz' ? 'Study session' : 'Session results');
  return (
    '<div class="layout"><aside class="sidebar"><div class="brand"><div class="brand-mark">' +
    icon('wheel', 30) +
    '</div><div><strong>Y&#39;all Pass</strong><span>NC Learners Permit Test Practice</span></div></div>' +
    '<nav class="side-nav" aria-label="Main navigation">' +
    navMarkup() +
    '</nav>' +
    '<div class="side-bottom"><div class="goal-card"><div class="goal-head"><span class="goal-icon">' +
    icon('target', 20) +
    '</span><strong>Daily goal</strong></div>' +
    '<div class="goal-count"><b>' +
    Math.min(m.today, 10) +
    '</b> / 10 answers</div><div class="track"><i style="width:' +
    Math.min(100, m.today * 10) +
    '%"></i></div><p>' +
    (m.today >= 10 ? 'Goal complete. Nice work!' : 'Build a daily study habit.') +
    '</p></div></div></aside>' +
    '<div class="workspace"><header class="topbar"><div class="crumb"><span class="mobile-mark">' +
    icon('wheel', 24) +
    '</span><span class="mobile-app-name">Y&#39;all Pass</span><strong class="crumb-current">' +
    label +
    '</strong></div>' +
    '<div class="saved">' +
    icon('save', 15) +
    '<span>' +
    (storageAvailable ? 'Saved on this device' : 'Storage unavailable') +
    '</span></div></header>' +
    '<main id="main" class="main' +
    (enter ? ' enter' : '') +
    '">' +
    (notice
      ? '<div class="notice" role="status">' +
        notice +
        ' <button data-action="dismiss" aria-label="Dismiss notice">×</button></div>'
      : '') +
    content +
    '</main>' +
    '<footer class="site-footer"><p class="footer-links">Study guides: <a href="/nc-permit-practice-test/">Practice test</a> · <a href="/nc-sign-test/">Sign test guide</a> · <a href="/nc-road-signs/">NC road signs</a> · <a href="/nc-permit-test-faq/">Permit test FAQ</a></p><p>Y&#39;all Pass is an independent study tool. It is not affiliated with, endorsed by, or associated with the North Carolina Division of Motor Vehicles (NCDMV) or NCDOT.</p></footer></div>' +
    '<nav class="bottom-nav" aria-label="Mobile navigation">' +
    navMarkup() +
    '</nav></div>'
  );
}
function heading(title: string, desc: string) {
  return '<div class="page-heading"><h1 tabindex="-1">' + title + '</h1><p>' + desc + '</p></div>';
}
function categoryCards(includeFlashcards = false) {
  const signs = STUDY_BANK.filter(q => q.signSkill === 'name');
  const flashSeen = signs.filter(q => profile.cards[q.id]).length;
  const flashCard = includeFlashcards
    ? '<button class="topic-card flash-topic" data-action="flashcards"><span class="topic-icon pink">' +
      icon('sign', 25) +
      '</span>' +
      '<span class="topic-text"><strong>Sign flashcards</strong><small>Reveal names and meanings</small>' +
      '<span class="topic-progress"><span class="track"><i style="width:' +
      (100 * flashSeen) / signs.length +
      '%"></i></span><em>' +
      flashSeen +
      '/' +
      signs.length +
      '</em></span></span><span class="chevron">›</span></button>'
    : '';
  return (
    '<div class="topic-grid">' +
    flashCard +
    categories
      .map(c => {
        const info = CATEGORIES[c],
          pool = STUDY_BANK.filter(q => q.category === c),
          seen = pool.filter(q => profile.cards[q.id]).length;
        return (
          '<button class="topic-card" data-action="topic" data-category="' +
          c +
          '"><span class="topic-icon ' +
          info.color +
          '">' +
          icon(info.icon, 25) +
          '</span>' +
          '<span class="topic-text"><strong>' +
          info.name +
          '</strong><small>' +
          info.description +
          '</small>' +
          '<span class="topic-progress"><span class="track"><i style="width:' +
          (100 * seen) / pool.length +
          '%"></i></span><em>' +
          seen +
          '/' +
          pool.length +
          '</em></span></span><span class="chevron">›</span></button>'
        );
      })
      .join('') +
    '</div>'
  );
}
function roadScene() {
  return (
    '<div class="hero-art road-scene" aria-hidden="true"><span class="sun"></span><span class="cloud c1"></span><span class="cloud c2"></span>' +
    '<span class="hills far"></span><span class="hills near"></span><span class="pines"></span>' +
    '<span class="roadway"><span class="lane"></span></span><span class="hero-car">' +
    carSvg('#ff4fa3', 120) +
    '</span></div>'
  );
}
function roadProgress(done: number, total: number) {
  const to = total ? (done / total) * 100 : 0,
    from = total ? (Math.max(0, done - 1) / total) * 100 : 0;
  return (
    '<div class="road-track" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax="' +
    total +
    '" aria-valuenow="' +
    done +
    '" style="--from:' +
    from +
    '%;--to:' +
    to +
    '%">' +
    '<i></i><span class="road-car">' +
    carSvg('#ff4fa3', 40) +
    '</span><span class="road-flag">🏁</span></div>'
  );
}
const cheers = ['Nailed it!', 'Correct!', 'You got it!', 'Smooth move!', 'Y&#39;all got this!', 'Right on!'];
const comboLines: [number, string][] = [
  [10, 'Unstoppable!'],
  [7, 'On fire!'],
  [5, 'Cruise control!'],
  [3, 'Smooth driving!']
];
function starRow(pct: number) {
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
  return (
    '<div class="star-row" role="img" aria-label="' +
    stars +
    ' of 3 stars">' +
    [0, 1, 2].map(i => '<span class="star' + (i < stars ? ' lit' : '') + '" style="--i:' + i + '">★</span>').join('') +
    '</div>'
  );
}
function resultHeadline(pct: number) {
  return pct >= 90
    ? 'Y&#39;all crushed it!'
    : pct >= 70
      ? 'Nice driving!'
      : pct >= 50
        ? 'Getting there!'
        : 'Every mile counts!';
}
function dashboard() {
  const m = metrics();
  const nextDue = STUDY_BANK.map(q => profile.cards[q.id]?.due)
    .filter(t => t > Date.now())
    .sort((a, b) => a - b)[0];
  return (
    '<div class="dashboard-heading"><div><h1 tabindex="-1">Future driver dashboard</h1></div><span class="streak-pill">' +
    icon('flame', 17) +
    ' ' +
    (m.streak ? m.streak + ' day streak' : 'Start a streak today') +
    '</span></div>' +
    '<section class="hero">' +
    roadScene() +
    '<div class="hero-content"><span class="hero-tag">' +
    icon('wheel', 15) +
    ' Level ' +
    m.level +
    ': ' +
    levelName(m.level) +
    '</span>' +
    '<h2>Ready for the road?</h2><p>Train for your NC permit, one quick round at a time.</p>' +
    '<div class="level-meter"><div class="track"><i style="width:' +
    (m.xp % 150) / 1.5 +
    '%"></i></div><small>' +
    (150 - (m.xp % 150)) +
    ' XP to level ' +
    (m.level + 1) +
    '</small></div>' +
    '<div class="hero-actions"><button class="primary" data-action="flashcards">Sign flashcards ' +
    icon('arrow', 19) +
    '</button>' +
    '<button class="hero-secondary" data-action="daily">Daily drive</button></div></div></section>' +
    (m.total === 0
      ? '<div class="first-step"><span class="stat-icon lavender">' +
        icon('bolt', 22) +
        '</span><div><strong>Your progress shows up here</strong><p>Answer your first 10 questions to see your XP, accuracy and reviews.</p></div>' +
        '<button class="secondary" data-action="daily">Start a daily drive</button></div>'
      : '<div class="stats-grid">' +
        [
          ['bolt', 'lavender', m.xp.toLocaleString(), 'Total XP', 'Points earned'],
          ['target', 'mint', m.quizTotal ? m.accuracy + '%' : '—', 'Quiz accuracy', 'All-time quiz answers'],
          ['clock', 'peach', String(m.due), 'Due for review', 'Ready to revisit']
        ]
          .map(
            ([ic, col, val, title, sub]) =>
              '<div class="stat-card"><span class="stat-icon ' +
              col +
              '">' +
              icon(ic, 22) +
              '</span><div><strong>' +
              val +
              '</strong><span>' +
              title +
              '</span><small>' +
              sub +
              '</small></div></div>'
          )
          .join('') +
        '</div>') +
    '<div class="mobile-goal"><span>' +
    icon('target', 17) +
    ' Daily goal</span><div class="track"><i style="width:' +
    Math.min(100, m.today * 10) +
    '%"></i></div><b>' +
    Math.min(10, m.today) +
    '/10</b></div>' +
    '<div class="section-heading"><div><h2>Study topics</h2></div><button class="text-button" data-page="play">All modes ' +
    icon('arrow', 16) +
    '</button></div>' +
    categoryCards(true) +
    (m.seen && nextDue
      ? '<div class="next-review">' +
        icon('clock', 19) +
        '<span>Next scheduled review · ' +
        new Date(nextDue).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        }) +
        '</span></div>'
      : '') +
    '<div class="tip-strip">' +
    icon('book', 20) +
    ' <span>Questions reference the official NC Driver Handbook.</span><a href="' +
    HANDBOOK +
    '" target="_blank" rel="noreferrer">Open handbook ↗</a></div>'
  );
}
function playPage() {
  const modes = [
    [
      'flashcards',
      'sign',
      'pink',
      'Sign flashcards',
      'Recall a sign’s name and meaning, reveal the answer, and rate your recall.'
    ],
    [
      'daily',
      'wheel',
      'lavender',
      'Daily drive',
      'A focused 10-question round that prioritizes due reviews and introduces new material.'
    ],
    [
      'signs',
      'sign',
      'peach',
      'Sign sprint',
      'Name NC traffic signs and practice their meanings in a 10-question round.'
    ],
    [
      'exam',
      'trophy',
      'mint',
      'Practice exam',
      'A mixed 35-question run with 25 knowledge questions and 10 signs. Review results at the end.'
    ],
    [
      'free',
      'refresh',
      'blue',
      'Free practice',
      'Extra practice across all topics, including questions that are not due yet.'
    ],
    ['details', 'target', 'yellow', 'Sign details', 'Optional practice identifying sign colors and shapes.']
  ];
  return (
    heading('Quick play', 'Choose a session and put your knowledge to work.') +
    '<div class="mode-grid">' +
    modes
      .map(
        ([action, ic, col, title, desc]) =>
          '<button class="mode-card" data-action="' +
          action +
          '"><span class="topic-icon ' +
          col +
          '">' +
          icon(ic, 26) +
          '</span><h2>' +
          title +
          '</h2><p>' +
          desc +
          '</p><span class="mode-start">Start round ' +
          icon('arrow', 17) +
          '</span></button>'
      )
      .join('') +
    '</div>' +
    '<div class="section-heading"><div><h2>Choose a topic</h2></div></div>' +
    categoryCards()
  );
}
function badges() {
  const m = metrics();
  return [
    ['wheel', 'First drive', 'Answer your first question', m.total >= 1],
    [
      'sign',
      'Sign scout',
      'Study 10 traffic signs',
      new Set(BANK.filter(q => q.sign && profile.cards[q.id]).map(q => q.sign)).size >= 10
    ],
    ['flame', 'On a roll', 'Study 3 days in a row', longestStreak(profile.history) >= 3],
    ['trophy', 'Road captain', 'Earn 600 XP', m.xp >= 600],
    ['target', 'Long haul', 'Master 20 questions', m.mastered >= 20],
    [
      'shield',
      'Full map',
      'Explore every topic',
      categories.every(c => BANK.some(q => q.category === c && profile.cards[q.id]))
    ]
  ].map(([ic, title, desc, earned]) => [
    ic,
    title,
    desc,
    Boolean(earned || profile.awards?.includes(String(title)))
  ]) as [string, string, string, boolean][];
}
function progressPage() {
  const m = metrics();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });
  const counts = days.map(d => profile.history.filter(a => dayKey(a.at) === dayKey(d.getTime())).length);
  const max = Math.max(10, ...counts);
  return (
    heading('Progress', 'See how your study habit and long-term recall are developing.') +
    '<div class="stats-grid">' +
    [
      ['bolt', 'lavender', m.xp, 'Total XP'],
      ['target', 'mint', m.quizTotal ? m.accuracy + '%' : '—', 'Quiz accuracy'],
      ['flame', 'peach', m.streak + ' ' + (m.streak === 1 ? 'day' : 'days'), 'Current streak']
    ]
      .map(
        ([ic, col, v, t]) =>
          '<div class="stat-card"><span class="stat-icon ' +
          col +
          '">' +
          icon(String(ic)) +
          '</span><div><strong>' +
          v +
          '</strong><span>' +
          t +
          '</span></div></div>'
      )
      .join('') +
    '</div>' +
    '<section class="panel"><div class="section-heading compact"><div><div class="eyebrow">Last 7 days</div><h2>Study activity</h2></div><span class="subtle">' +
    m.total +
    ' total answers</span></div>' +
    '<div class="chart">' +
    days
      .map(
        (d, i) =>
          '<div class="chart-col"><span>' +
          counts[i] +
          '</span><div class="bar-space"><i style="height:' +
          Math.max(2, (counts[i] / max) * 100) +
          '%"></i></div><small>' +
          d.toLocaleDateString('en-US', { weekday: 'short' }) +
          '</small></div>'
      )
      .join('') +
    '</div></section>' +
    '<section class="panel"><div class="section-heading compact"><div><h2>Topic progress</h2></div><span class="subtle">' +
    m.mastered +
    ' mastered</span></div>' +
    categories
      .map(c => {
        const pool = STUDY_BANK.filter(q => q.category === c),
          done = pool.filter(q => profile.cards[q.id]?.interval >= 7).length;
        return (
          '<div class="progress-row"><strong>' +
          CATEGORIES[c].name +
          '</strong><div class="track"><i style="width:' +
          (done / pool.length) * 100 +
          '%"></i></div><span>' +
          done +
          '/' +
          pool.length +
          '</span></div>'
        );
      })
      .join('') +
    '<p class="subtle">Mastered means a review interval of at least seven days.</p></section>' +
    '<div class="section-heading"><div><h2>Badges</h2></div></div><div class="badge-grid">' +
    badges()
      .map(
        ([ic, title, desc, earned]) =>
          '<div class="badge-card ' +
          (earned ? 'earned' : '') +
          '"><span class="topic-icon ' +
          (earned ? 'yellow' : 'neutral') +
          '">' +
          icon(ic) +
          '</span><strong>' +
          title +
          '</strong><small>' +
          desc +
          '</small><em>' +
          (earned ? 'Unlocked' : 'Locked') +
          '</em></div>'
      )
      .join('') +
    '</div>'
  );
}
function settingsPage() {
  return (
    heading('Settings', 'Manage your local study data and explore the sources.') +
    '<section class="panel settings-panel"><h2>Study data</h2><p>Progress stays in this browser on this device. Export a backup to move it to another browser.</p>' +
    '<div class="button-row"><button class="secondary" data-action="export">' +
    icon('download', 18) +
    ' Export progress</button><button class="secondary" data-action="import">' +
    icon('upload', 18) +
    ' Import progress</button></div>' +
    '<input type="file" id="import-file" accept=".json,application/json" hidden><hr><h3>Reset progress</h3><p>Remove your scores, review schedule and badges from this browser.</p><button class="danger" data-action="reset">Reset local progress</button></section>' +
    '<section class="panel settings-panel"><h2>Sources & study method</h2><p>Questions are original practice items based on the North Carolina Driver Handbook. Page numbers refer to the printed handbook. This is an independent study aid.</p>' +
    '<ul class="source-links"><li><a href="' +
    HANDBOOK +
    '" target="_blank" rel="noreferrer">North Carolina Driver Handbook ↗</a></li>' +
    '<li><a href="https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/driver-license-tests.aspx" target="_blank" rel="noreferrer">NCDMV driver license tests ↗</a></li>' +
    '<li><a href="https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/test.aspx" target="_blank" rel="noreferrer">NCDMV sample test page ↗</a></li></ul>' +
    '<p>Missed questions return after one minute. Good answers start with a ten-minute review, then move to day-based intervals. Hard and easy ratings adjust the schedule. Due items appear first in study rounds. Correct early practice keeps the existing review date.</p></section>'
  );
}
function start(mode: Mode, category?: Category) {
  const now = Date.now();
  let questions: Question[];
  if (mode === 'exam') {
    questions = [
      ...shuffle(STUDY_BANK.filter(q => q.category !== 'signs')).slice(0, 25),
      ...selectCards(STUDY_BANK, emptyProfile(now), now, 10, 'signs')
    ];
  } else if (mode === 'details') {
    questions = selectCards(
      BANK.filter(q => q.signSkill === 'shape' || q.signSkill === 'color'),
      profile,
      now,
      10,
      'signs',
      true
    );
  } else {
    const filter = mode === 'signs' ? 'signs' : category;
    questions = selectCards(STUDY_BANK, profile, now, 10, filter, mode !== 'daily');
  }
  if (!questions.length) {
    page = 'play';
    run = null;
    notice = 'Your reviews are scheduled. Try free practice or return when a review is due.';
    render(true);
    return;
  }
  questions = questions.map(q => presentQuestion(q, profile));
  run = {
    mode,
    label:
      mode === 'daily'
        ? 'Daily drive'
        : mode === 'signs'
          ? 'Sign sprint'
          : mode === 'exam'
            ? 'Practice exam'
            : mode === 'free'
              ? 'Free practice'
              : mode === 'details'
                ? 'Sign details'
                : CATEGORIES[category!].name,
    category,
    questions,
    index: 0,
    choice: null,
    rating: 'good',
    options: shuffle(questions[0].choices),
    correct: 0,
    xp: 0,
    chain: 0,
    answers: [],
    examChoices: []
  };
  page = 'quiz';
  notice = '';
  render(true);
}
function record(q: Question, correct: boolean, rating: Rating, chosen = run!.choice || '') {
  const r = run!;
  r.chain = correct ? r.chain + 1 : 0;
  const xp = correct ? 10 + Math.min(4, Math.max(0, r.chain - 1) * 2) : 0;
  r.correct += Number(correct);
  r.xp += xp;
  r.answers.push({ q, correct, chosen });
  const now = Date.now();
  profile.cards[q.id] = schedule(profile.cards[q.id], correct, rating, now);
  profile.history.push({ id: q.id, at: now, correct, xp });
  save();
}
function quizPage() {
  const r = run!,
    q = r.questions[r.index],
    answered = r.choice !== null;
  const exam = r.mode === 'exam';
  const right = answered && r.choice === q.answer;
  const combo = right ? r.chain + 1 : 0;
  const comboLine = comboLines.find(([n]) => combo >= n);
  return (
    '<div class="quiz-top"><button class="text-button" data-action="leave">' +
    icon('back', 18) +
    ' Exit session</button><span class="subtle">' +
    r.label +
    '</span></div>' +
    '<div class="quiz-progress"><div><strong>Question ' +
    (r.index + 1) +
    ' of ' +
    r.questions.length +
    '</strong><span>' +
    (exam ? 'Results at end' : icon('bolt', 16) + ' ' + r.xp + ' XP') +
    '</span></div>' +
    roadProgress(r.index, r.questions.length) +
    '</div>' +
    '<section class="quiz-panel"><div class="quiz-category"><span class="topic-icon ' +
    CATEGORIES[q.category].color +
    '">' +
    icon(CATEGORIES[q.category].icon, 19) +
    '</span>' +
    CATEGORIES[q.category].name +
    '</div>' +
    '<h1 tabindex="-1" class="question-title">' +
    q.prompt +
    '</h1>' +
    (q.sign ? '<div class="sign-display">' + signImage(q.sign) + '</div>' : '') +
    '<div class="answers">' +
    r.options
      .map((option, i) => {
        let cls = '';
        if (answered && !exam) cls = option === q.answer ? 'correct' : option === r.choice ? 'incorrect' : 'muted';
        if (exam && answered && option === r.choice) cls = 'chosen';
        // Right and wrong are shown with an icon and words, not only color.
        const mark =
          cls === 'correct'
            ? '<span class="answer-mark">' +
              icon('check', 20) +
              '</span><span class="sr-only">' +
              (option === r.choice ? 'Your answer, correct' : 'Correct answer') +
              '</span>'
            : cls === 'incorrect'
              ? '<span class="answer-mark">' +
                icon('cross', 20) +
                '</span><span class="sr-only">Your answer, incorrect</span>'
              : cls === 'chosen'
                ? '<span class="sr-only">Your answer</span>'
                : '';
        return (
          '<button class="answer ' +
          cls +
          '" data-action="answer" data-index="' +
          i +
          '" ' +
          (answered ? 'disabled' : '') +
          '><span class="answer-letter">' +
          String.fromCharCode(65 + i) +
          '</span><span class="answer-text">' +
          option +
          '</span>' +
          mark +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    (answered ? '' : '<p class="key-hint">Tip: press 1 to ' + r.options.length + ' to pick an answer.</p>') +
    (answered && !exam
      ? '<div class="feedback ' +
        (right ? 'right' : 'wrong') +
        '" role="status" tabindex="-1"><strong class="feedback-title">' +
        (right ? cheers[(r.index + r.correct) % cheers.length] : 'Not quite. Here’s the rule.') +
        '</strong>' +
        (comboLine
          ? '<span class="combo">' + icon('flame', 16) + ' ' + combo + ' in a row · ' + comboLine[1] + '</span>'
          : '') +
        '<p>' +
        q.explanation +
        '</p>' +
        sourceLinks(q) +
        '</div>' +
        (r.choice === q.answer
          ? '<div class="rating-label" id="rating-label">Review timing · optional</div>' +
            '<div class="button-row rating-row" role="group" aria-labelledby="rating-label">' +
            (['hard', 'good', 'easy'] as Rating[])
              .map(
                v =>
                  '<button class="secondary rating-option" data-action="rate" data-rating="' +
                  v +
                  '" aria-pressed="' +
                  (r.rating === v) +
                  '">' +
                  { hard: 'Hard · sooner', good: 'Good · default', easy: 'Easy · later', again: '' }[v] +
                  '</button>'
              )
              .join('') +
            '</div>'
          : '<p class="rating-label">This question will return in 1 minute.</p>') +
        '<button class="primary continue-button" data-action="continue" aria-keyshortcuts="Enter">' +
        (r.index + 1 === r.questions.length ? 'See results' : 'Next question') +
        ' ' +
        icon('arrow', 18) +
        '</button>'
      : '') +
    (answered && exam
      ? '<div class="button-row"><button class="primary small" data-action="exam-next" aria-keyshortcuts="Enter">Next question ' +
        icon('arrow', 17) +
        '</button></div>'
      : '') +
    '</section>'
  );
}
function flashcardPage() {
  if (!flash) {
    const scopes: [FlashScope, string, string][] = [
      ['all', 'All signs', 'Practice every sign, starting with due and new cards.'],
      ['due', 'Due for review', 'Review signs whose scheduled time has arrived.'],
      ['missed', 'Missed signs', 'Revisit signs you last marked or answered incorrectly.']
    ];
    return (
      heading('Sign flashcards', 'Name the sign and explain what it means before revealing the answer.') +
      '<div class="flash-scope-grid">' +
      scopes
        .map(([scope, title, desc]) => {
          const count = signFlashDeck(STUDY_BANK, profile, Date.now(), scope).length;
          return (
            '<button class="mode-card" data-action="flash-start" data-scope="' +
            scope +
            '" ' +
            (!count ? 'disabled' : '') +
            '>' +
            '<span class="topic-icon pink">' +
            icon('sign', 24) +
            '</span><h2>' +
            title +
            '</h2><p>' +
            desc +
            '</p>' +
            '<span class="mode-start">' +
            (count ? count + ' cards ' + icon('arrow', 17) : 'No cards yet') +
            '</span></button>'
          );
        })
        .join('') +
      '</div><p class="subtle">Flashcards share review schedules and progress with sign-name quizzes.</p>'
    );
  }
  const f = flash;
  if (f.index >= f.deck.length) {
    return (
      heading('Flashcard recap', 'Your review ratings have been saved on this device.') +
      '<section class="result-panel celebrate"><span class="result-icon">' +
      icon('trophy', 34) +
      '</span>' +
      starRow((f.recognized / f.deck.length) * 100) +
      '<p class="result-cheer">' +
      resultHeadline((f.recognized / f.deck.length) * 100) +
      '</p><h2><span data-count="' +
      f.recognized +
      '">' +
      f.recognized +
      '</span> / ' +
      f.deck.length +
      ' recalled</h2><p>' +
      f.missed +
      ' marked Again for an earlier review.</p>' +
      '<div class="button-row centered"><button class="primary" data-action="flash-home">Choose a deck</button>' +
      '<button class="secondary" data-action="flash-start" data-scope="missed">Review missed signs</button></div></section>'
    );
  }
  const q = f.deck[f.index];
  const meaning = BANK.find(item => item.sign === q.sign && item.signSkill === 'meaning');
  const image = signImage(q.sign!);
  const face =
    '<div class="flash-flip' +
    (f.revealed ? ' is-flipped' : '') +
    '"><div class="flash-rotor">' +
    '<button class="flash-card-face flash-front" data-action="flash-reveal" ' +
    (f.revealed ? 'inert aria-hidden="true"' : '') +
    '><span class="flash-image">' +
    image +
    '</span>' +
    '<strong>What is this sign?</strong><span class="flash-hint">Say its name and meaning, then tap to reveal</span>' +
    '<span class="primary">Reveal answer ' +
    icon('arrow', 18) +
    '</span></button>' +
    '<div class="flash-card-face revealed flash-back" ' +
    (f.revealed ? '' : 'inert aria-hidden="true"') +
    '><div class="flash-image">' +
    image +
    '</div>' +
    '<div class="flash-answer" tabindex="-1"><span class="eyebrow">Sign name</span><h2>' +
    q.answer +
    '</h2>' +
    '<p><strong>Meaning</strong> · ' +
    (meaning?.answer || q.explanation) +
    '</p><p class="subtle">' +
    q.explanation +
    '</p>' +
    sourceLinks(q) +
    '</div></div></div></div>' +
    '<div class="flash-rating-panel" ' +
    (f.revealed ? '' : 'hidden') +
    '>' +
    '<p class="rating-label">How well did you recall it? Select a rating to save and continue.</p>' +
    '<div class="flash-ratings">' +
    (['again', 'hard', 'good', 'easy'] as Rating[])
      .map(
        (rating, i) =>
          '<button class="secondary" data-action="flash-grade" data-rating="' +
          rating +
          '"><strong>' +
          ['Again', 'Hard', 'Good', 'Easy'][i] +
          '</strong><small>' +
          ['Missed it', 'Took effort', 'Recalled it', 'Instant recall'][i] +
          '</small></button>'
      )
      .join('') +
    '</div></div>';
  return (
    '<div class="quiz-top"><button class="text-button" data-action="flash-home">' +
    icon('back', 18) +
    ' Choose deck</button><span class="subtle">Sign flashcards</span></div>' +
    '<div class="quiz-progress"><div><strong>Card ' +
    (f.index + 1) +
    ' of ' +
    f.deck.length +
    '</strong><span>' +
    f.recognized +
    ' recalled</span></div>' +
    roadProgress(f.index, f.deck.length) +
    '</div>' +
    '<section class="flash-session"><h1 tabindex="-1" class="flash-title">Identify the sign</h1>' +
    face +
    '</section>'
  );
}
function startFlash(scope: FlashScope) {
  const deck = signFlashDeck(STUDY_BANK, profile, Date.now(), scope);
  if (!deck.length) {
    flash = null;
    notice = 'No cards in that deck right now.';
    render(true);
    return;
  }
  flash = { scope, deck, index: 0, revealed: false, recognized: 0, missed: 0 };
  notice = '';
  render(true);
}
function gradeFlash(rating: Rating) {
  if (page !== 'flashcards' || !flash?.revealed || flash.index >= flash.deck.length) return;
  const q = flash.deck[flash.index];
  profile = gradeSignFlash(profile, q, rating);
  if (rating === 'again') flash.missed++;
  else flash.recognized++;
  flash.index++;
  flash.revealed = false;
  save();
  render(true);
}
const verdictCopy = {
  start: [
    'Let&#39;s find out',
    'Answer a few questions in each topic, then take a practice exam. This page will tell you where you stand.'
  ],
  building: ['Still building', 'Some topics need more practice. Start with the ones at the top of the list.'],
  close: ['Almost ready', 'Every topic is close. Finish the weaker ones, then pass a practice exam to confirm.'],
  ready: [
    'Ready for the test',
    'Every topic is ready and you passed your latest practice exam. Keep a daily drive going until test day.'
  ]
};
function readinessRow(t: TopicReadiness) {
  const info = CATEGORIES[t.category];
  return (
    '<li class="ready-row status-' +
    t.status +
    '"><span class="topic-icon ' +
    info.color +
    '">' +
    icon(info.icon, 22) +
    '</span><div class="ready-text"><strong>' +
    info.name +
    '</strong><span>' +
    (t.recentTotal
      ? Math.round(t.accuracy * 100) + '% of your last ' + t.recentTotal + ' answers correct'
      : 'No quiz answers yet') +
    ' · ' +
    t.seen +
    ' of ' +
    t.total +
    ' questions seen</span></div><span class="ready-status">' +
    (t.status === 'new' && t.answered ? 'Needs more answers' : STATUS_LABELS[t.status]) +
    '</span><button class="secondary small" data-action="topic" data-category="' +
    t.category +
    '" aria-label="Practice ' +
    info.name +
    '">Practice</button></li>'
  );
}
function readyPage() {
  const topics = categories.map(c => topicReadiness(profile, STUDY_BANK, c));
  const v = verdict(topics, profile.exams);
  const latest = profile.exams?.[profile.exams.length - 1];
  const order = { practice: 0, almost: 1, new: 2, ready: 3 };
  const sorted = [...topics].sort((a, b) => order[a.status] - order[b.status] || a.accuracy - b.accuracy);
  const [title, desc] = verdictCopy[v.level];
  return (
    heading('Am I ready?', 'Where you stand on each part of the NC permit tests, from your recent answers.') +
    '<section class="panel ready-verdict verdict-' +
    v.level +
    '"><span class="result-icon">' +
    icon(v.level === 'ready' ? 'trophy' : 'shield', 30) +
    '</span><div><h2>' +
    title +
    '</h2><p>' +
    desc +
    '</p></div></section>' +
    '<section class="panel"><div class="section-heading compact"><h2>Topics</h2><span class="subtle">Ready means at least ' +
    Math.round((PASS_MARK + 0.05) * 100) +
    '% of your last 10 or more answers correct, with half the topic seen</span></div><ul class="ready-list">' +
    sorted.map(readinessRow).join('') +
    '</ul></section>' +
    '<section class="panel"><div class="section-heading compact"><h2>Practice exam</h2></div>' +
    (latest
      ? '<p>Your latest practice exam: knowledge ' +
        latest.knowledge[0] +
        ' of ' +
        latest.knowledge[1] +
        ' (' +
        (passed(latest.knowledge) ? 'passed' : 'below target') +
        '), signs ' +
        latest.signs[0] +
        ' of ' +
        latest.signs[1] +
        ' (' +
        (passed(latest.signs) ? 'passed' : 'below target') +
        ').</p>'
      : '<p>You haven&#39;t taken a practice exam yet. It has 25 knowledge and 10 sign questions, scored separately.</p>') +
    '<div class="button-row"><button class="primary small" data-action="exam">' +
    (latest ? 'Take another practice exam ' : 'Take a practice exam ') +
    icon('arrow', 17) +
    '</button></div></section>'
  );
}
function examParts(r: Run) {
  const score = scoreExam(r.answers);
  const parts: [string, [number, number]][] = [
    ['Knowledge test', score.knowledge],
    ['Sign test', score.signs]
  ];
  const both = parts.every(([, p]) => passed(p));
  return (
    '<section class="panel exam-parts"><h2>' +
    (both ? 'You would pass both parts' : 'Not passing yet') +
    '</h2><p class="subtle">The knowledge and sign tests are passed separately. Practice target: ' +
    Math.round(PASS_MARK * 100) +
    '% on each part. The NC Driver Handbook doesn&#39;t list an official passing score.</p><ul class="exam-part-list">' +
    parts
      .map(
        ([name, p]) =>
          '<li class="' +
          (passed(p) ? 'pass' : 'miss') +
          '"><span class="answer-mark">' +
          icon(passed(p) ? 'check' : 'cross', 20) +
          '</span><strong>' +
          name +
          '</strong><span>' +
          p[0] +
          ' of ' +
          p[1] +
          ' (' +
          Math.round((p[0] / p[1]) * 100) +
          '%)</span><em>' +
          (passed(p) ? 'Passed' : 'Below target') +
          '</em></li>'
      )
      .join('') +
    '</ul><a class="text-link" href="#/ready">See your readiness by topic</a></section>'
  );
}
function resultsPage() {
  const r = run!;
  const pct = Math.round((r.correct / r.questions.length) * 100);
  return (
    heading(
      r.mode === 'exam' ? 'Practice exam complete' : 'Drive complete',
      'Your answers have been added to your review schedule.'
    ) +
    '<section class="result-panel celebrate"><span class="result-icon">' +
    icon('trophy', 34) +
    '</span>' +
    starRow(pct) +
    '<p class="result-cheer">' +
    resultHeadline(pct) +
    '</p><h2><span data-count="' +
    pct +
    '">' +
    pct +
    '</span>% accuracy</h2>' +
    '<p>' +
    r.correct +
    ' of ' +
    r.questions.length +
    ' correct · +' +
    r.xp +
    ' XP</p><div class="button-row centered"><button class="primary small" data-action="daily">Start another drive ' +
    icon('arrow', 18) +
    '</button><button class="secondary" data-page="dashboard">Dashboard</button></div></section>' +
    (r.mode === 'exam' ? examParts(r) : '') +
    '<section class="panel"><h2>Answer review</h2>' +
    r.answers
      .map(
        ({ q, correct, chosen }) =>
          '<div class="review-row"><span class="review-mark ' +
          (correct ? 'ok' : 'miss') +
          '">' +
          icon(correct ? 'check' : 'refresh', 17) +
          '</span><div class="review-content">' +
          (q.sign ? signImage(q.sign, 'review-sign') : '') +
          '<strong>' +
          q.prompt +
          '</strong>' +
          (correct ? '' : '<p>Your answer: ' + chosen + '</p>') +
          '<p>Answer: ' +
          q.answer +
          '</p><p>' +
          q.explanation +
          '</p>' +
          sourceLinks(q) +
          '</div></div>'
      )
      .join('') +
    '</section>'
  );
}
function render(focus = false) {
  const content =
    page === 'dashboard'
      ? dashboard()
      : page === 'play'
        ? playPage()
        : page === 'ready'
          ? readyPage()
          : page === 'progress'
            ? progressPage()
            : page === 'settings'
              ? settingsPage()
              : page === 'quiz'
                ? quizPage()
                : page === 'flashcards'
                  ? flashcardPage()
                  : resultsPage();
  root.innerHTML = shell(content, focus);
  if (focus) {
    syncUrl();
    window.scrollTo({ top: 0 });
    root.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }
  const finish = root.querySelector<HTMLElement>('.result-panel.celebrate');
  if (focus && finish) {
    root.querySelectorAll<HTMLElement>('[data-count]').forEach(el => countUp(el));
    const lit = finish.querySelectorAll('.star.lit').length;
    confettiFrom(finish.querySelector('.result-icon'), 50 + lit * 30, 10 + lit);
    if (lit >= 2) setTimeout(() => confetti({ shower: true, count: lit * 60 }), 350);
  }
}
async function go(next: Page) {
  if (!(await confirmLeave())) return;
  page = next;
  run = null;
  flash = null;
  notice = '';
  render(true);
}

// ---- Screen addresses --------------------------------------------------
// Every screen has its own hash address (#/play, #/quiz/signs, ...) so the
// browser's Back button works and screens can be bookmarked or shared.
const pageHashes: Partial<Record<Page, string>> = {
  dashboard: '#/',
  play: '#/play',
  ready: '#/ready',
  progress: '#/progress',
  settings: '#/settings',
  flashcards: '#/flashcards',
  results: '#/results'
};
function pageHash(p: Page) {
  return pageHashes[p] ?? '#/';
}
function currentHash() {
  if (page === 'quiz' && run) return run.mode === 'topic' ? '#/quiz/topic/' + run.category : '#/quiz/' + run.mode;
  return pageHash(page);
}
const homeTitle = document.title;
let shownHash = location.hash || '#/';
let replaceUrl = false;
function syncUrl() {
  const hash = currentHash();
  const label =
    page === 'quiz' && run
      ? run.label
      : page === 'results'
        ? 'Session results'
        : (nav.find(n => n.page === page)?.label ?? 'Sign flashcards');
  document.title = page === 'dashboard' ? homeTitle : label + " | Y'all Pass";
  // Results replace the finished quiz, so Back skips the old round.
  const replace = replaceUrl || (hash === '#/results' && shownHash.startsWith('#/quiz'));
  replaceUrl = false;
  if (hash === shownHash) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', hash);
  shownHash = hash;
}
const modes: Mode[] = ['daily', 'signs', 'details', 'exam', 'free'];
function applyHash(hash: string) {
  const [first, second, third] = hash.replace(/^#\/?/, '').split('/');
  run = null;
  flash = null;
  notice = '';
  replaceUrl = true; // the address already says where the person asked to go
  if (first === 'quiz' && second === 'topic' && categories.includes(third as Category)) {
    start('topic', third as Category);
    return;
  }
  if (first === 'quiz' && modes.includes(second as Mode)) {
    start(second as Mode);
    return;
  }
  const match = (Object.keys(pageHashes) as Page[]).find(p => p !== 'results' && pageHashes[p] === '#/' + first);
  page = match ?? 'dashboard';
  render(true);
}
let routing = false;
async function onHashChange() {
  const hash = location.hash || '#/';
  // Back fires both hashchange and popstate; handle each address change once.
  if (hash === shownHash || routing) return;
  routing = true;
  const leave = await confirmLeave();
  routing = false;
  if (!leave) {
    history.pushState(null, '', shownHash);
    return;
  }
  shownHash = hash;
  applyHash(hash);
}
window.addEventListener('hashchange', onHashChange);
window.addEventListener('popstate', onHashChange);

// ---- Confirmation dialog -----------------------------------------------
// An accessible replacement for window.confirm that matches the app's look.
function ask(title: string, message: string, confirmLabel: string, danger = false): Promise<boolean> {
  return new Promise(resolve => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.createElement('dialog');
    dialog.className = 'welcome-dialog confirm-dialog';
    dialog.setAttribute('aria-labelledby', 'confirm-title');
    dialog.setAttribute('aria-describedby', 'confirm-message');
    dialog.innerHTML =
      '<h2 id="confirm-title">' +
      title +
      '</h2><p id="confirm-message">' +
      message +
      '</p><div class="button-row"><button type="button" class="secondary" value="cancel">Cancel</button>' +
      '<button type="button" class="' +
      (danger ? 'danger' : 'primary') +
      '" value="ok">' +
      confirmLabel +
      '</button></div>';
    document.body.append(dialog);
    const finish = (ok: boolean) => {
      dialog.close();
      dialog.remove();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
      resolve(ok);
    };
    dialog.addEventListener('click', e => {
      const value = (e.target as Element).closest('button')?.value;
      if (value) finish(value === 'ok');
    });
    dialog.addEventListener('cancel', e => {
      e.preventDefault();
      finish(false);
    });
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('button[value="cancel"]')?.focus();
  });
}
function confirmLeave() {
  if (page !== 'quiz' || !run) return Promise.resolve(true);
  return run.mode === 'exam'
    ? ask('Leave this exam?', 'Its answers will be discarded.', 'Leave exam', true)
    : ask('Leave this session?', 'Your completed answers are saved.', 'Leave session');
}

function advance() {
  const r = run!;
  if (r.index + 1 >= r.questions.length) {
    if (r.mode === 'exam') {
      r.examChoices.forEach((choice, i) =>
        record(
          r.questions[i],
          choice === r.questions[i].answer,
          choice === r.questions[i].answer ? 'good' : 'again',
          choice
        )
      );
      profile.exams = [...(profile.exams || []), scoreExam(r.answers)].slice(-20);
      save(false);
    }
    page = 'results';
    render(true);
    return;
  }
  r.index++;
  r.choice = null;
  r.rating = 'good';
  r.options = shuffle(r.questions[r.index].choices);
  render(true);
}
root.addEventListener('click', e => {
  const el = (e.target as Element).closest<HTMLButtonElement>('button');
  if (!el) return;
  if (el.dataset.page) {
    go(el.dataset.page as Page);
    return;
  }
  const action = el.dataset.action;
  if (action === 'flashcards') {
    go('flashcards');
    return;
  }
  if (action === 'flash-home') {
    flash = null;
    notice = '';
    render(true);
    return;
  }
  if (action === 'flash-start') {
    const scope = el.dataset.scope;
    if (scope === 'all' || scope === 'due' || scope === 'missed') startFlash(scope);
    return;
  }
  if (action === 'flash-reveal' && flash && !flash.revealed) {
    flash.revealed = true;
    root.querySelector('.flash-flip')?.classList.add('is-flipped');
    const front = root.querySelector<HTMLElement>('.flash-front');
    const back = root.querySelector<HTMLElement>('.flash-back');
    if (front) {
      front.inert = true;
      front.setAttribute('aria-hidden', 'true');
    }
    if (back) {
      back.inert = false;
      back.removeAttribute('aria-hidden');
    }
    const ratings = root.querySelector<HTMLElement>('.flash-rating-panel');
    if (ratings) ratings.hidden = false;
    root.querySelector<HTMLElement>('.flash-answer')?.focus({ preventScroll: true });
    return;
  }
  if (action === 'flash-grade') {
    const rating = el.dataset.rating;
    if (rating === 'good' || rating === 'easy') confettiFrom(el, rating === 'easy' ? 45 : 25, 7);
    if (rating === 'again' || rating === 'hard' || rating === 'good' || rating === 'easy') gradeFlash(rating);
    return;
  }
  if (action === 'daily' || action === 'signs' || action === 'exam' || action === 'free' || action === 'details') {
    start(action);
    return;
  }
  if (action === 'topic') {
    start('topic', el.dataset.category as Category);
    return;
  }
  if (action === 'leave') {
    go('dashboard');
    return;
  }
  if (action === 'dismiss') {
    notice = '';
    render();
    return;
  }
  if (action === 'answer' && run && run.choice === null) {
    run.choice = run.options[Number(el.dataset.index)];
    if (run.mode === 'exam') run.examChoices.push(run.choice);
    render();
    const q = run.questions[run.index];
    if (run.mode !== 'exam' && run.choice === q.answer) {
      const picked = root.querySelector('.answer.correct');
      const combo = run.chain + 1;
      confettiFrom(picked, combo >= 3 ? 70 : 40, combo >= 3 ? 10 : 8);
      floatText(picked, '+' + (10 + Math.min(4, Math.max(0, combo - 1) * 2)) + ' XP');
    }
    root.querySelector<HTMLElement>(run.mode === 'exam' ? '[data-action="exam-next"]' : '.feedback')?.focus();
    if (run.mode !== 'exam') root.querySelector('.feedback')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  if (action === 'rate' && run && run.choice !== null) {
    run.rating = el.dataset.rating as Rating;
    root
      .querySelectorAll<HTMLButtonElement>('.rating-option')
      .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rating === run!.rating)));
    return;
  }
  if (action === 'continue' && run && run.choice !== null) {
    const q = run.questions[run.index];
    record(q, run.choice === q.answer, run.choice === q.answer ? run.rating : 'again');
    advance();
    return;
  }
  if (action === 'exam-next' && run && run.choice !== null) {
    advance();
    return;
  }
  if (action === 'export') {
    const url = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yall-pass-progress.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (action === 'import') {
    root.querySelector<HTMLInputElement>('#import-file')?.click();
    return;
  }
  if (action === 'reset') {
    ask(
      'Reset all progress?',
      'This permanently removes your scores, review schedule and badges from this browser.',
      'Reset progress',
      true
    ).then(ok => {
      if (!ok) return;
      profile = emptyProfile();
      save(false);
      notice = 'Progress reset.';
      render();
    });
    return;
  }
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.querySelector('dialog[open]')) return;
  // Quizzes: 1 to 4 (or A to D) pick an answer; Enter goes to the next question.
  if (page === 'quiz' && run) {
    const target = e.target as Element;
    if (target.closest('input, textarea, select')) return;
    if (run.choice === null) {
      const index = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
      if (e.key.length === 1 && index >= 0 && index < run.options.length) {
        e.preventDefault();
        root.querySelector<HTMLButtonElement>('.answer[data-index="' + index + '"]')?.click();
      }
    } else if (e.key === 'Enter' && !target.closest('button, a')) {
      e.preventDefault();
      root.querySelector<HTMLButtonElement>('[data-action="continue"], [data-action="exam-next"]')?.click();
    }
    return;
  }
  if (page !== 'flashcards' || !flash?.revealed) return;
  const rating = ({ '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' } as Record<string, Rating>)[e.key];
  if (rating) {
    e.preventDefault();
    gradeFlash(rating);
  }
});
root.addEventListener('change', async e => {
  const input = e.target as HTMLInputElement;
  if (input.id !== 'import-file' || !input.files?.[0]) return;
  try {
    const file = input.files[0];
    if (file.size > 10000000) throw Error();
    const data: unknown = JSON.parse(await file.text());
    if (!validProfile(data, ids)) throw Error();
    if (await ask('Import this backup?', 'It replaces the progress saved in this browser.', 'Import backup')) {
      profile = data;
      save(false);
      notice = 'Progress imported.';
    }
  } catch {
    notice = 'That file is not a valid Y&#39;all Pass backup.';
  }
  render();
});
lastMilestones = milestones();
if (location.hash && location.hash !== '#/') applyHash(location.hash);
else render();
