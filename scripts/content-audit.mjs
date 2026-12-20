import { mkdir, writeFile } from 'node:fs/promises';
import { BANK, HANDBOOK, CATEGORIES } from '../dist/bank.js';
import { extraReferences } from '../dist/references.js';

const escape = s => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ');
const lines = [
  '# Question reference ledger',
  '',
  'Reviewed December 19, 2026 against the December 2026 NC Driver Handbook and NCDMV guidance. Each entry includes its current wording, alternatives, answer, feedback and source page. Sign cards use the handbook illustrations. Shape and color cards are optional practice.',
  '',
  'This ledger records the app’s original practice questions. NCDMV’s sample-test page did not expose question text in the retrieved page content. These questions are not represented as official exam items.',
  '',
  'The handbook’s printed page numbers are two less than its PDF page numbers. Supplemental links flag rules checked against current state law or NCDMV guidance.',
  ''
];
for (const [category, details] of Object.entries(CATEGORIES)) {
  lines.push('## ' + details.name, '');
  for (const q of BANK.filter(q => q.category === category)) {
    lines.push('### ' + q.id, '');
    if (q.sign) lines.push('Sign image — [`' + q.sign + '`](../public/signs/' + q.sign + '.png) · ' + q.signSkill, '');
    lines.push('**Prompt** ' + escape(q.prompt), '');
    for (const variant of q.variants || []) lines.push('- ' + escape(variant));
    if (q.variants?.length) lines.push('');
    lines.push(
      '**Answer** ' + escape(q.answer),
      '',
      '**Other choices** ' +
        q.choices
          .filter(c => c !== q.answer)
          .map(escape)
          .join(' · '),
      '',
      '**Feedback** ' + escape(q.explanation),
      '',
      '[Handbook p. ' +
        q.page +
        '](' +
        HANDBOOK +
        '#page=' +
        (q.page + 2) +
        ')' +
        extraReferences(q)
          .map(s => ' · [' + s.label + '](' + s.url + ')')
          .join(''),
      ''
    );
  }
}
await mkdir('docs', { recursive: true });
await writeFile('docs/question-audit.md', lines.join('\n'));
console.log('Wrote docs/question-audit.md for ' + BANK.length + ' cards.');
