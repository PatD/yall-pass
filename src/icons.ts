const paths: Record<string,string> = {
  wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.5 10h6.3m4.4 0h6.3M12 14.4V21"/>',
  home:'<path d="m3 10 9-7 9 7v10H6V10m4 10v-7h5v7"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  chart:'<path d="M4 20h17M7 16v-5m5 5V5m5 11V8"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.6 2.2-2 .9-2-.9-2 3.5 1.7 1.5v2.5L3.4 14l2 3.5 2-.9 2 .9L10 20h4l.6-2.5 2-.9 2 .9 2-3.5-1.7-1.8v-2.5l1.7-1.5-2-3.5-2 .9-2-.9L14 3z"/>',
  sign:'<path d="m8 3 8 0 5 5v8l-5 5H8l-5-5V8z"/><path d="M8 12h8"/>',
  signal:'<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="6.5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="17.5" r="1.3"/>',
  road:'<path d="M7 3 3 21m14-18 4 18M12 3v3m0 4v4m0 4v3"/>',
  shield:'<path d="m12 2 8 3v6c0 5-3.2 8.5-8 11-4.8-2.5-8-6-8-11V5z"/><path d="m8 12 3 3 5-6"/>',
  bike:'<circle cx="5.5" cy="17" r="4"/><circle cx="18.5" cy="17" r="4"/><path d="m5.5 17 5-9 5 9H5.5m9-12h3l1 4 0 8M8 7h4"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="8" cy="11" r="2"/><path d="M5 16c1-2 5-2 6 0m3-5h5m-5 4h4"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  flame:'<path d="M12 2c2 5-1 7 3 10 1-2 2-3 3-4 4 6 3 13-6 14C3 21 2 14 6 9c0 4 2 5 3 6-1-6 4-8 3-13z"/>',
  book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/>',
  trophy:'<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v2a5 5 0 0 0 4 5m8-7h4v2a5 5 0 0 1-4 5m-4 2v5m-5 2h10"/>',
  save:'<path d="M5 3h12l4 4v14H3V3zM7 3v6h10V3M7 21v-8h10v8"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  refresh:'<path d="M20 8a8 8 0 1 0 1 7m-1-12v5h-5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  cards:'<rect x="3" y="6" width="13" height="16" rx="2.5"/><path d="M8 3.5 18.5 2a2.5 2.5 0 0 1 2.8 2.1l1.6 11.4a2.5 2.5 0 0 1-2 2.8L19 18.5"/><path d="M7 14h5"/>',
  cross:'<path d="M6 6l12 12M18 6 6 18"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>'
};
export function icon(name: string, size = 22): string {
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[name] || '')+'</svg>';
}
