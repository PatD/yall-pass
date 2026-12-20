// Celebration effects: confetti, floating XP, toasts and count-ups.
// Everything here is decorative. Each effect checks the reduced-motion
// preference and either skips the motion or shows the end state at once.

const COLORS = ['#6a3df5', '#c8f560', '#ff7a3d', '#ff4fa3', '#ffd23f', '#18c2a5', '#4cc3ff', '#c8102e'];
// Dogwood blossoms (the NC state flower) are drawn in white or blush pink.
const DOGWOOD = ['#ffffff', '#ffe1ee'];

export function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type Particle = { x:number; y:number; vx:number; vy:number; rot:number; vr:number; size:number; color:string; shape:number; life:number; max:number };
let canvas: HTMLCanvasElement | null = null;
let particles: Particle[] = [];
let frame = 0;

function ensureCanvas(): CanvasRenderingContext2D | null {
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

function tick() {
  const ctx = ensureCanvas();
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter(p => p.life < p.max && p.y < window.innerHeight + 40);
  for (const p of particles) {
    p.life++;
    p.vy += 0.22;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    const fade = Math.min(1, (p.max - p.life) / 25);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2); ctx.fill(); }
    else if (p.shape === 2) { ctx.beginPath(); ctx.moveTo(0, -p.size / 2); ctx.lineTo(p.size / 2, p.size / 2); ctx.lineTo(-p.size / 2, p.size / 2); ctx.closePath(); ctx.fill(); }
    else drawDogwood(ctx, p.size * 1.6, p.color);
    ctx.restore();
  }
  if (particles.length) frame = requestAnimationFrame(tick);
  else { frame = 0; canvas.remove(); canvas = null; }
}

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** A flowering dogwood blossom: four notched bracts around a green-gold center. */
function drawDogwood(ctx: CanvasRenderingContext2D, size: number, color: string) {
  const r = size / 2;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#d98cb0';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.75, -r * 0.35, r * 0.2, -r);
    ctx.lineTo(0, -r * 0.82);
    ctx.lineTo(-r * 0.2, -r);
    ctx.quadraticCurveTo(-r * 0.75, -r * 0.35, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b5476f';
    ctx.beginPath(); ctx.arc(0, -r * 0.9, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.restore();
  }
  ctx.fillStyle = '#9bb53c';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
}

/** A burst of confetti from a point, or a shower across the top of the screen. */
export function confetti(options: { x?: number; y?: number; count?: number; power?: number; shower?: boolean } = {}) {
  if (reducedMotion() || typeof requestAnimationFrame !== 'function') return;
  const { count = 60, power = 9, shower = false } = options;
  const x = options.x ?? window.innerWidth / 2, y = options.y ?? window.innerHeight / 3;
  for (let i = 0; i < Math.min(count, 260 - particles.length); i++) {
    const angle = shower ? Math.PI / 2 + (Math.random() - 0.5) * 0.6 : -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = shower ? 2 + Math.random() * 3 : power * (0.45 + Math.random() * 0.75);
    const shape = Math.floor(Math.random() * 4);
    particles.push({
      x: shower ? Math.random() * window.innerWidth : x,
      y: shower ? -20 - Math.random() * window.innerHeight * 0.4 : y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
      size: 7 + Math.random() * 7, color: shape === 3 ? pick(DOGWOOD) : pick(COLORS),
      shape, life: 0, max: shower ? 260 : 110 + Math.random() * 60
    });
  }
  if (!frame) frame = requestAnimationFrame(tick);
}

/** Confetti that starts from the middle of an element. */
export function confettiFrom(el: Element | null, count = 45, power = 8) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, power });
}

/** A short label such as "+12 XP" that floats up from an element. */
export function floatText(el: Element | null, text: string) {
  if (!el || reducedMotion()) return;
  const r = el.getBoundingClientRect();
  const tag = document.createElement('span');
  tag.className = 'fx-float';
  tag.setAttribute('aria-hidden', 'true');
  tag.textContent = text;
  tag.style.left = (r.right - 70 + window.scrollX) + 'px';
  tag.style.top = (r.top + window.scrollY) + 'px';
  document.body.appendChild(tag);
  tag.addEventListener('animationend', () => tag.remove());
  setTimeout(() => tag.remove(), 2000);
}

/** Counts a number up from zero inside the element. The final text is already in place for assistive tech. */
export function countUp(el: HTMLElement | null, duration = 900) {
  if (!el || reducedMotion()) return;
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || target <= 0) return;
  const startTime = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1 && el.isConnected) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

/** A pop-up announcement for milestones. Announced politely to screen readers. */
export function toast(title: string, detail: string, iconHtml = '') {
  let stack = document.getElementById('fx-toasts');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'fx-toasts';
    stack.className = 'fx-toasts';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const item = document.createElement('div');
  item.className = 'fx-toast';
  item.innerHTML = '<span class="fx-toast-icon">' + iconHtml + '</span><span><strong></strong><small></small></span>';
  item.querySelector('strong')!.textContent = title;
  item.querySelector('small')!.textContent = detail;
  stack.appendChild(item);
  const r = item.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height, count: 40, power: 7 });
  setTimeout(() => { item.classList.add('leaving'); setTimeout(() => item.remove(), 400); }, 4200);
}

/** A small side-view car used on progress roads and in the hero. */
export function carSvg(color = '#ff4fa3', size = 44): string {
  return '<svg class="car-svg" aria-hidden="true" width="' + size + '" height="' + Math.round(size * 0.55) + '" viewBox="0 0 64 35">' +
    '<path d="M6 24c0-5 2-8 7-9l8-7c2-2 4-3 7-3h12c3 0 5 1 7 3l6 7c5 1 8 3 8 8v3c0 1-1 2-2 2H8c-1 0-2-1-2-2z" fill="' + color + '"/>' +
    '<path d="M23 10c1-1 3-2 5-2h4v8H17zM36 8h4c2 0 3 1 4 2l5 6H36z" fill="#d9f6ff"/>' +
    '<rect x="55" y="19" width="5" height="3" rx="1.5" fill="#ffe680"/>' +
    (size >= 80 ? '<rect x="25" y="18" width="16" height="6" rx="1.5" fill="#fff"/><text x="33" y="22.6" text-anchor="middle" font-size="4.6" font-weight="800" font-family="system-ui,sans-serif" fill="#1d1640">Y&#39;ALL</text>' : '') +
    '<g class="wheel"><circle cx="18" cy="28" r="6" fill="#1d1640"/><circle cx="18" cy="28" r="2.4" fill="#e8e4f4"/><path d="M18 23v10M13 28h10" stroke="#e8e4f4" stroke-width="1"/></g>' +
    '<g class="wheel"><circle cx="49" cy="28" r="6" fill="#1d1640"/><circle cx="49" cy="28" r="2.4" fill="#e8e4f4"/><path d="M49 23v10M44 28h10" stroke="#e8e4f4" stroke-width="1"/></g></svg>';
}

/** A small black-and-white spiral lighthouse, the finish line on progress roads. */
let lighthouseCount = 0;
export function lighthouseSvg(size = 30): string {
  const clip = 'lh-tower-' + (++lighthouseCount);
  return '<svg class="lighthouse-svg" aria-hidden="true" width="' + Math.round(size * 0.6) + '" height="' + size + '" viewBox="0 0 24 40">' +
    '<defs><clipPath id="' + clip + '"><path d="M8 13h8l2 24H6z"/></clipPath></defs>' +
    '<path d="M4 37h16v3H4z" fill="#6a6488"/>' +
    '<path d="M8 13h8l2 24H6z" fill="#fff"/>' +
    '<g clip-path="url(#' + clip + ')" fill="#1d1640"><path d="M4 18 20 12v4L4 22zM4 27l16-6v4L4 31zM4 36l16-6v4L4 40z"/></g>' +
    '<path d="M8 13h8l2 24H6z" fill="none" stroke="#1d1640" stroke-width=".8"/>' +
    '<path d="M7 11h10v2H7z" fill="#1d1640"/><path d="M9 6h6v5H9z" fill="#ffd23f"/><path d="M8 4h8l-4-3z" fill="#1d1640"/><path d="M8.5 5h7v1h-7z" fill="#1d1640"/>' +
    '<path class="lighthouse-beam" d="M15 8.5 24 5v7z" fill="#ffe680" opacity=".8"/></svg>';
}

/** The app's cardinal (NC state bird), an original drawing used on results, level-ups and the caught-up message. */
export function cardinalSvg(size = 64): string {
  return '<svg class="cardinal-svg" aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 64 64">' +
    '<path d="M44 40c6 2 12 8 16 16-7-1-13-4-18-9z" fill="#9e0f24"/>' +
    '<path d="M18 26c0-9 7-16 15-15l-2-9 9 8c6 3 9 9 9 16 0 13-9 22-20 22-8 0-13-5-13-12 0-4 1-7 2-10z" fill="#d7193a"/>' +
    '<path d="M30 34c6 0 12 4 14 10-4 3-9 5-14 5-6 0-10-3-11-8 3-4 7-7 11-7z" fill="#b5122e"/>' +
    '<path d="M16 22c4-3 9-3 13 0l-2 9c-3 2-8 2-12-1z" fill="#1d1640"/>' +
    '<path d="M18 23.5 8 29l10 4.5z" fill="#ff9a3d"/><path d="M18 28.6 8 29" stroke="#d9661f" stroke-width=".7"/>' +
    '<circle cx="24" cy="23" r="2.6" fill="#fff"/><circle cx="23.4" cy="23.2" r="1.4" fill="#1d1640"/>' +
    '<path d="M26 52v6m6-6v6m-9 0h6m3 0h6" stroke="#8a5a00" stroke-width="1.6" stroke-linecap="round"/></svg>';
}

/** A flowering dogwood blossom as an inline drawing, used on the postcard stamp. */
export function dogwoodSvg(size = 32): string {
  const bract = (deg: number) => '<path transform="rotate(' + deg + ' 16 16)" d="M16 16Q24 12 18 3L16 5 14 3Q8 12 16 16z" fill="#fff" stroke="#d98cb0" stroke-width=".8"/><circle transform="rotate(' + deg + ' 16 16)" cx="16" cy="4.6" r="1" fill="#b5476f"/>';
  return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 32 32">' + [0, 90, 180, 270].map(bract).join('') + '<circle cx="16" cy="16" r="3" fill="#9bb53c"/></svg>';
}
