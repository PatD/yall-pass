import type { Question } from './core.js';

type Reference = { label: string; url: string };
const statute = (section: string): Reference => ({
  label: 'NC law · G.S. '+section,
  url: 'https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_20/GS_'+section+'.html'
});
const teen: Reference = {
  label: 'NCDMV · Teen drivers',
  url: 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/teen-drivers.aspx'
};
const level1: Reference = {
  label: 'NCDMV · Level 1 learner permit',
  url: 'https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/level1.aspx'
};
const speedLaw: Reference = {
  label: 'NC Session Law 2026-46 · § 17',
  url: 'https://www.ncleg.gov/EnactedLegislation/SessionLaws/HTML/2025-2026/SL2026-46.html'
};
const moveOver: Reference = {
  label: 'NCDOT · Move Over law',
  url: 'https://www.ncdot.gov/initiatives-policies/safety/driving-safety/Pages/move-over-law.aspx'
};

export function extraReferences(q: Question): Reference[] {
  if (q.id === 'rules-2' || q.id === 'rules-3' || q.id === 'rules-4') return [speedLaw];
  if (q.id === 'sharing-2' || q.id.startsWith('scenario-sharing-move-over') || q.id === 'coverage-move-over-fallback') return [moveOver,statute('20-157')];
  if (/^sharing-1[5-8]$/.test(q.id) || q.id.startsWith('scenario-sharing-bus-') || q.id === 'coverage-bus-center-four') return [statute('20-217')];
  if (q.id === 'sharing-7' || q.id === 'scenario-sharing-bike-pass' || q.id === 'coverage-bike-no-pass' ||
      q.id === 'sharing-3' || q.id === 'scenario-sharing-farm-turn' || q.id === 'signals-13' || q.id === 'sign-no-pass' || q.id === 'sign-name-no-pass') return [statute('20-150')];
  if (q.id === 'coverage-eligibility-certificate') return [level1,teen];
  if (q.category === 'license') return [teen];
  return [];
}
