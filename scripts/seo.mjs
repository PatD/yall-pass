// Search engine content generated at build time: the home page's readable
// fallback text, static study pages built from the question bank, and
// robots.txt and sitemap.xml. Everything here is plain HTML, so it costs
// nothing extra to host.

// The public address of the site. Set SITE_URL to override it. On Netlify,
// URL is the site's main address, which becomes the custom domain once one is
// added.
export const SITE_URL = (process.env.SITE_URL || process.env.URL || 'https://yallpass.netlify.app').replace(/\/+$/, '');
export const SITE_NAME = "Y'all Pass";
export const HOME_TITLE = "NC Learner's Permit Practice Test (Free) | Y'all Pass";
export const HOME_DESCRIPTION =
  "Free North Carolina learner's permit practice test. Study road signs and rules from the NC Driver Handbook with quizzes and flashcards. Works offline on your phone.";
const DISCLAIMER =
  "Y'all Pass is an independent study tool. It is not affiliated with, endorsed by, or associated with the North Carolina Division of Motor Vehicles (NCDMV) or NCDOT.";
const DMV_TESTS = 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/driver-license-tests.aspx';
const DMV_TEENS = 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/teen-drivers.aspx';
const DMV_SAMPLE = 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/test.aspx';

export const TOPIC_SLUGS = {
  signs: 'traffic-signs',
  signals: 'signals-and-markings',
  rules: 'rules-of-the-road',
  safety: 'safe-driving',
  sharing: 'sharing-the-road',
  license: 'permit-basics'
};
const TOPIC_INTROS = {
  signs:
    'The NC sign test asks you to identify regulatory and warning signs by their color and shape and explain what each one means. These practice questions cover sign names and meanings.',
  signals:
    'Traffic lights, arrows, flashing signals, pavement markings and hand signals all appear on the NC written test. Practice what each one requires you to do.',
  rules:
    'Speed limits, right of way, turns, lanes, passing and parking make up a large share of the NC written test. Practice the rules of the road from the NC Driver Handbook.',
  safety:
    'Following distance, hazards, night and bad-weather driving, emergencies, and alcohol and drug laws. Practice the safe-driving questions from the NC Driver Handbook.',
  sharing:
    'Emergency vehicles, school buses, pedestrians, bicyclists, motorcycles, trucks and farm equipment. Practice how NC law says to share the road.',
  license:
    "Age limits, driver education, the driving log, Level One and Level Two restrictions and graduating to a full license under North Carolina's graduated licensing system."
};
export const SAMPLE_SIZE = 10;

export const esc = value =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonLd = data =>
  '<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>';
export const pageUrl = path => SITE_URL + path;

// Head tags shared by every page, including the app's index.html.
export function headTags({ title, description, path }) {
  const url = pageUrl(path);
  return [
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(description) + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="' + esc(SITE_NAME) + '">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + pageUrl('/og-image.jpg') + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Y\'all Pass: NC learner\'s permit test practice">',
    '<meta name="twitter:card" content="summary_large_image">'
  ].join('\n');
}

function breadcrumbs(trail) {
  return jsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: pageUrl(path)
    }))
  });
}

export function homeStructuredData() {
  return jsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: SITE_URL + '/',
    description: HOME_DESCRIPTION,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any (web browser)',
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
    image: pageUrl('/og-image.jpg')
  });
}

const topics = categories =>
  Object.entries(categories).map(([key, info]) => ({ key, slug: TOPIC_SLUGS[key], ...info }));
const topicPath = key => '/topics/' + TOPIC_SLUGS[key] + '/';

// Text inside <div id="app"> that search engines and link previews read.
// The app replaces it as soon as its script runs.
export function homeFallback({ STUDY_BANK, CATEGORIES }) {
  return (
    '<main class="seo-fallback">' +
    "<h1>NC learner's permit practice test</h1>" +
    "<p>Y'all Pass is a free study game for the North Carolina learner's permit written and sign tests. Practice " +
    STUDY_BANK.length +
    ' questions based on the NC Driver Handbook with quick rounds, sign flashcards, a practice exam and spaced repetition that brings back the questions you miss. It works on your phone, even offline.</p>' +
    '<h2>Study topics</h2><ul>' +
    topics(CATEGORIES)
      .map(t => '<li><a href="' + topicPath(t.key) + '">' + esc(t.name) + '</a>: ' + esc(t.description) + '</li>')
      .join('') +
    '</ul><p><a href="/nc-road-signs/">All NC road signs and their meanings</a> · <a href="/nc-permit-test-faq/">NC permit test FAQ</a></p>' +
    '<p>' +
    esc(DISCLAIMER) +
    '</p></main>'
  );
}

function layout({ title, description, path, body, data = '' }) {
  return (
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '<meta name="theme-color" content="#fff8f0">\n' +
    headTags({ title, description, path }) +
    '\n' +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">\n' +
    '<link rel="stylesheet" href="/styles.css">\n' +
    data +
    '\n</head>\n<body class="static-body">\n' +
    '<header class="static-header"><a class="static-brand" href="/"><img src="/favicon.svg" alt="" width="34" height="34"><span>Y&#39;all Pass</span></a>' +
    '<nav aria-label="Study guides"><a href="/nc-road-signs/">Road signs</a><a href="/nc-permit-test-faq/">Test FAQ</a><a class="primary" href="/">Start practicing</a></nav></header>\n' +
    '<main class="static-main">' +
    body +
    '</main>\n' +
    '<footer class="site-footer static-footer"><p>' +
    esc(DISCLAIMER) +
    '</p></footer>\n</body>\n</html>\n'
  );
}

const cta = text => '<p class="static-cta"><a class="primary" href="/">' + esc(text) + '</a></p>';
const handbookLink = (handbook, page) =>
  '<a href="' +
  handbook +
  '#page=' +
  (page + 2) +
  '" target="_blank" rel="noreferrer">NC Driver Handbook, p. ' +
  page +
  '</a>';

function otherTopics(categories, current) {
  return (
    '<section class="static-section"><h2>More NC permit test topics</h2><ul class="static-links">' +
    topics(categories)
      .filter(t => t.key !== current)
      .map(t => '<li><a href="' + topicPath(t.key) + '">' + esc(t.name) + '</a></li>')
      .join('') +
    '<li><a href="/nc-road-signs/">All NC road signs</a></li><li><a href="/nc-permit-test-faq/">NC permit test FAQ</a></li></ul></section>'
  );
}

// An even spread of questions across a topic, so samples aren't all from one
// handbook page.
export function sampleQuestions(pool, size = SAMPLE_SIZE) {
  if (pool.length <= size) return pool;
  return Array.from({ length: size }, (_, i) => pool[Math.floor((i * pool.length) / size)]);
}

function topicPage(bank, key) {
  const { STUDY_BANK, CATEGORIES, HANDBOOK, SIGN_DESCRIPTIONS } = bank;
  const info = CATEGORIES[key];
  const pool = STUDY_BANK.filter(q => q.category === key);
  const title = 'NC Permit Test Practice: ' + info.name + " | Y'all Pass";
  const description =
    "Free NC learner's permit practice questions on " +
    info.name.toLowerCase() +
    ' (' +
    info.description.toLowerCase() +
    '), with answers and NC Driver Handbook page references.';
  const path = topicPath(key);
  const questions = sampleQuestions(pool)
    .map(
      (q, i) =>
        '<li class="static-question">' +
        (q.sign
          ? '<img src="/signs/' +
            q.sign +
            '.png" alt="' +
            esc(SIGN_DESCRIPTIONS[q.sign] || 'Traffic sign') +
            '" width="96" height="96" loading="lazy">'
          : '') +
        '<h3>' +
        (i + 1) +
        '. ' +
        esc(q.prompt) +
        '</h3>' +
        '<ul class="static-choices">' +
        [...q.choices]
          .sort()
          .map(c => '<li>' + esc(c) + '</li>')
          .join('') +
        '</ul>' +
        '<details><summary>Show answer</summary><p><strong>' +
        esc(q.answer) +
        '.</strong> ' +
        esc(q.explanation) +
        '</p><p class="subtle">Source: ' +
        handbookLink(HANDBOOK, q.page) +
        '</p></details></li>'
    )
    .join('');
  const body =
    '<div class="page-heading"><div class="eyebrow">NC PERMIT TEST PRACTICE</div><h1>' +
    esc(info.name) +
    ' practice questions</h1>' +
    '<p>' +
    esc(TOPIC_INTROS[key]) +
    '</p></div>' +
    (key === 'signs'
      ? '<p>See every sign with its name and meaning on the <a href="/nc-road-signs/">NC road signs page</a>.</p>'
      : '') +
    '<section class="panel"><h2>' +
    Math.min(SAMPLE_SIZE, pool.length) +
    ' sample questions</h2><ol class="static-questions">' +
    questions +
    '</ol></section>' +
    "<p>Y'all Pass has " +
    pool.length +
    ' ' +
    esc(info.name.toLowerCase()) +
    ' questions in all. Practice them in short rounds, and the app brings back the ones you miss until you know them.</p>' +
    cta('Practice all ' + pool.length + ' questions') +
    otherTopics(CATEGORIES, key);
  return { path, html: layout({ title, description, path, body, data: breadcrumbs([[info.name, path]]) }) };
}

function signsPage({ STUDY_BANK, CATEGORIES, HANDBOOK, SIGN_DESCRIPTIONS }) {
  const names = new Map(STUDY_BANK.filter(q => q.signSkill === 'name').map(q => [q.sign, q.answer]));
  const signs = STUDY_BANK.filter(q => q.signSkill === 'meaning' && names.has(q.sign));
  const path = '/nc-road-signs/';
  const title = "NC Road Signs and Meanings for the Permit Test | Y'all Pass";
  const description =
    'All ' +
    signs.length +
    " road signs to know for the North Carolina permit sign test, with each sign's name, meaning, shape and color, from the NC Driver Handbook.";
  const body =
    '<div class="page-heading"><div class="eyebrow">NC SIGN TEST STUDY GUIDE</div><h1>NC road signs and their meanings</h1>' +
    '<p>The NCDMV sign test asks you to identify regulatory and warning signs by their color and shape and explain what each one means. Here are the ' +
    signs.length +
    " signs Y'all Pass covers, with their names and meanings.</p></div>" +
    '<ul class="static-signs">' +
    signs
      .map(
        q =>
          '<li class="static-sign" id="' +
          q.sign +
          '"><img src="/signs/' +
          q.sign +
          '.png" alt="' +
          esc(SIGN_DESCRIPTIONS[q.sign] || names.get(q.sign)) +
          '" width="88" height="88" loading="lazy">' +
          '<div><h2>' +
          esc(names.get(q.sign)) +
          '</h2><p><strong>Meaning:</strong> ' +
          esc(q.answer) +
          '.</p><p>' +
          esc(q.explanation) +
          '</p>' +
          '<p class="subtle">' +
          handbookLink(HANDBOOK, q.page) +
          '</p></div></li>'
      )
      .join('') +
    '</ul>' +
    cta('Practice signs with flashcards') +
    otherTopics(CATEGORIES, 'signs');
  return { path, html: layout({ title, description, path, body, data: breadcrumbs([['NC road signs', path]]) }) };
}

// Facts here come from NCDMV pages and the NC Driver Handbook, which the
// question bank already cites. Keep them in step with the bank when the law
// changes.
export const FAQ = [
  [
    "What tests do you take for an NC learner's permit?",
    'A Level One learner permit applicant must pass a written knowledge test, a traffic sign test and a vision test.',
    [DMV_TESTS, 'NCDMV driver license tests']
  ],
  [
    'What is on the NC written permit test?',
    'The knowledge test covers North Carolina traffic laws and safe driving practices from the NC Driver Handbook. It is offered in multiple languages, and oral tests are available on request.',
    [DMV_TESTS, 'NCDMV driver license tests']
  ],
  [
    'What is on the NC sign test?',
    'The sign test covers regulatory and warning signs. You identify signs by their color and shape and explain what each one means.',
    ['/nc-road-signs/', 'NC road signs and meanings']
  ],
  [
    'What if I fail the NC permit test?',
    'NCDMV says applicants who do not pass the knowledge test may retake it after seven calendar days.',
    [DMV_TESTS, 'NCDMV driver license tests']
  ],
  [
    "How old do you have to be for a learner's permit in NC?",
    'You must be at least 15 and under 18 for a Level One limited learner permit.',
    [DMV_TEENS, 'NCDMV teen drivers']
  ],
  [
    'What driver education does a teen need?',
    'North Carolina requires an approved driver education course with at least 30 hours of classroom instruction and six hours behind the wheel for a teen Level One permit.',
    [DMV_TEENS, 'NCDMV teen drivers']
  ],
  [
    'How long do you have to hold a Level One permit?',
    'You must hold the Level One permit for at least nine months before applying for a Level Two limited provisional license, and your driving log must show at least 60 hours of supervised driving, including at least 10 at night.',
    [DMV_TEENS, 'NCDMV teen drivers']
  ],
  [
    'When can a Level One learner drive?',
    'During the first six months, a Level One learner may drive only between 5 a.m. and 9 p.m. with a supervising driver. After six months, they may drive at any time with a supervising driver.',
    [DMV_TEENS, 'NCDMV teen drivers']
  ],
  [
    'Is there an official NC practice test?',
    "NCDMV publishes sample test questions. Y'all Pass adds a free 35-question practice exam and topic practice based on the NC Driver Handbook. Its results are for study only and are not an official score.",
    [DMV_SAMPLE, 'NCDMV sample test']
  ]
];

function faqPage({ CATEGORIES }) {
  const path = '/nc-permit-test-faq/';
  const title = "NC Learner's Permit Test FAQ: Tests, Age and Requirements | Y'all Pass";
  const description =
    "What's on the North Carolina learner's permit written and sign tests, how old you have to be, driver education, the driving log, Level One rules and retakes.";
  const link = ([href, label]) =>
    '<a href="' +
    href +
    '"' +
    (href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : '') +
    '>' +
    esc(label) +
    (href.startsWith('http') ? ' ↗' : '') +
    '</a>';
  const body =
    '<div class="page-heading"><div class="eyebrow">NC PERMIT TEST FAQ</div><h1>NC learner\'s permit test: common questions</h1>' +
    "<p>Answers to common questions about the North Carolina learner's permit tests and the Level One permit. Check NCDMV for the latest rules before your appointment.</p></div>" +
    FAQ.map(
      ([q, a, source]) =>
        '<section class="panel static-faq"><h2>' +
        esc(q) +
        '</h2><p>' +
        esc(a) +
        '</p><p class="subtle">Source: ' +
        link(source) +
        '</p></section>'
    ).join('') +
    cta('Take a free practice test') +
    otherTopics(CATEGORIES, null);
  const data =
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      }))
    }) +
    '\n' +
    breadcrumbs([['NC permit test FAQ', path]]);
  return { path, html: layout({ title, description, path, body, data }) };
}

export function staticPages(bank) {
  return [signsPage(bank), faqPage(bank), ...Object.keys(bank.CATEGORIES).map(key => topicPage(bank, key))];
}

export function robotsTxt() {
  return 'User-agent: *\nAllow: /\n\nSitemap: ' + pageUrl('/sitemap.xml') + '\n';
}

export function sitemapXml(paths) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '  <url><loc>' + esc(pageUrl(path)) + '</loc></url>').join('\n') +
    '\n</urlset>\n'
  );
}
