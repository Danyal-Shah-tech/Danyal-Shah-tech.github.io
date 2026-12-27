import { route, type Run } from './path';

const FRAMES = 10;
const SPEED = 88; // design pixels a second
const GAP = 20; // between words
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(width < 1180px)');

/** Runs `draw` from 0 to 1 over `ms`, easing out. */
const glide = (ms: number, draw: (t: number) => void) =>
  new Promise<void>((done) => {
    if (calm.matches) ms = 0;
    const began = performance.now();
    const step = (now: number) => {
      const t = ms ? Math.min(1, (now - began) / ms) : 1;
      draw(1 - (1 - t) ** 3);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });

export function plumb(works: HTMLElement) {
  const part = works.querySelector<HTMLButtonElement>('.part')!;
  const wheel = works.querySelector<HTMLButtonElement>('.wheel')!;
  const hint = works.querySelector<HTMLElement>('.hint')!;
  const box = works.querySelector<HTMLElement>('.words')!;
  const words = [...box.querySelectorAll<HTMLElement>('.word')];

  // All frames of the two moving parts arrive after the page is up.
  const load = (el: HTMLElement, src: string) => {
    const sheet = new Image();
    sheet.src = src;
    sheet.decode().then(
      () => {
        el.style.setProperty('--sheet', `url("${sheet.src}")`);
        el.classList.add('turns');
      },
      () => {},
    );
  };
  const ready = () => {
    load(part, works.dataset.part!);
    load(wheel, works.dataset.wheel!);
  };
  if (document.readyState === 'complete') ready();
  else addEventListener('load', ready, { once: true });

  // ---- Where things are --------------------------------------------------------------------------------------
  /** Screen pixels to one design pixel. */
  let k = 1;
  let run: Run;
  const measure = () => {
    k = wheel.offsetWidth / 160;
    const width = works.clientWidth / k;
    run = small.matches
      ? { x: width - 162.7, y: 103.3, low: 500, end: -220, turnsDown: false }
      : { x: 1274, y: 232, low: 690, end: 158, turnsDown: true };
  };
  /** How far the loose part has to go, in screen pixels. */
  const home = () => (small.matches ? { x: 144 * k, y: -150 * k } : { x: 138 * k, y: -180 * k });

  // ---- The words ---------------------------------------------------------------------------------------------
  let moves: Animation[] = [];
  let cycle = 1; // length of the whole train, in design pixels
  let travelled = 0; // how far it has gone since the page opened
  let zero = 0; // the first word’s clock when the train was last put down
  let flowing = false;

  const place = () => {
    measure();
    if (!k) return; // the window has no size yet, or not any more
    if (moves[0]) travelled += ((Number(moves[0].currentTime) - zero) / 1000) * SPEED;
    moves.forEach((move) => move.cancel());
    const way = route(run);
    const width = (el: HTMLElement) => el.offsetWidth / k;
    // The first sentence waits in the lower run, its first word furthest along. Words that don't fit there wait before the gap.
    const lead = way.along(small.matches ? width(words[0]!) / 2 + 24 : 216 + width(words[0]!) / 2);
    let s = lead + width(words[0]!) / 2;
    const starts = words.map((el) => {
      const w = width(el);
      if (el.classList.contains('first')) s = Math.min(s - 110, -10);
      else if (s > 0 && s - w < way.low) s = -10;
      const middle = s - w / 2;
      s -= w + GAP;
      return middle;
    });
    cycle = way.length + 120 - s;
    moves = words.map((el, i) => {
      const lean = Math.sin(i * 2.3 + 0.4) * 5;
      const points: Keyframe[] = [];
      // Long words are stiffer than the bends, so they cut the corner a little, and stay hidden until they reach the glass.
      const cut = width(el) / 16;
      const seen = way.glass - width(el) / 2 - 2;
      const frame = (at: number, opacity: number): Keyframe => {
        const { x, y, tilt, inward } = way.at(at);
        const sway = Math.sin(at / 95 + i * 1.9);
        const [px, py] = [x + inward.x * cut, y + inward.y * cut + sway * 5].map((v) => (v * k).toFixed(1));
        const turn = (tilt + lean * 0.6 + sway * 2.5).toFixed(2);
        return { offset: at / cycle, opacity, transform: `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${turn}deg)` };
      };
      const steps = Math.ceil((way.length - seen) / 34);
      points.push(frame(0, 0), frame(seen, 0));
      for (let n = 0; n <= steps; n++) points.push(frame(seen + (n / steps) * (way.length - seen), 1));
      const last = points.at(-1)!;
      points.push({ ...last, opacity: 0 }, { ...last, offset: 1, opacity: 0 });
      const move = el.animate(points, { duration: (cycle / SPEED) * 1000, iterations: Infinity });
      move.pause();
      move.currentTime = (((((starts[i]! + travelled) % cycle) + cycle) % cycle) / SPEED) * 1000;
      return move;
    });
    zero = Number(moves[0]!.currentTime);
    box.classList.add('ready');
    resume();
  };

  let onScreen = true;
  const resume = () => moves.forEach((move) => (flowing && onScreen && !calm.matches ? move.play() : move.pause()));
  new IntersectionObserver(([entry]) => {
    onScreen = entry!.isIntersecting;
    resume();
  }).observe(works);

  // ---- The wheel ---------------------------------------------------------------------------------------------
  let turned = 0;
  const spin = (by: number, ms: number) => {
    const from = turned;
    turned += by;
    return glide(ms, (t) => wheel.style.setProperty('--f', String(((Math.round(from + by * t) % FRAMES) + FRAMES) % FRAMES)));
  };
  const setFlow = (on: boolean) => {
    flowing = on;
    wheel.setAttribute('aria-label', on ? 'Stop the moving words' : 'Start the moving words');
    void spin(on ? 24 : -24, 900);
    if (on) resume();
    void glide(on ? 700 : 600, (t) => moves.forEach((move) => (move.playbackRate = on ? Math.max(0.05, t) : Math.max(0.05, 1 - t)))).then(
      () => {
        if (flowing === on) resume();
      },
    );
  };
  wheel.addEventListener('click', () => {
    if (!works.classList.contains('done')) {
      void spin(8, 500);
      hint.textContent = 'Nothing flows with a part missing. Drag it into the gap.';
    } else if (!calm.matches) {
      setFlow(!flowing);
      hint.textContent = flowing ? 'Moving again.' : 'Stopped. Turn the wheel to start again.';
    }
  });

  // ---- The loose part ----------------------------------------------------------------------------------------
  let at = { x: 0, y: 0 };
  let busy = false;
  const move = (x: number, y: number) => {
    at = { x, y };
    const goal = home();
    const left = Math.hypot(goal.x - x, goal.y - y) / Math.hypot(goal.x, goal.y);
    part.style.transform = `translate(${x}px, ${y}px)`;
    part.style.setProperty('--f', String(Math.round((1 - Math.min(1, left)) * (FRAMES - 1))));
  };
  const goTo = (x: number, y: number, ms: number) => {
    const from = { ...at };
    return glide(ms, (t) => move(from.x + (x - from.x) * t, from.y + (y - from.y) * t));
  };
  const fit = async () => {
    if (busy) return;
    busy = true;
    const goal = home();
    await goTo(goal.x, goal.y, 90 + Math.hypot(goal.x - at.x, goal.y - at.y) * 1.6);
    const hadFocus = document.activeElement === part;
    works.classList.add('done');
    if (hadFocus) wheel.focus({ preventScroll: true });
    hint.textContent = calm.matches ? 'It fits.' : 'It fits, and the words are moving. Turn the red wheel to stop them.';
    if (!calm.matches) setFlow(true);
  };

  part.addEventListener('pointerdown', (down) => {
    if (busy || down.button !== 0) return;
    part.setPointerCapture(down.pointerId);
    const start = { x: down.clientX - at.x, y: down.clientY - at.y };
    let far = 0;
    const drag = (event: PointerEvent) => {
      const x = event.clientX - start.x;
      const y = event.clientY - start.y;
      far = Math.max(far, Math.hypot(x, y));
      move(x, y);
      const goal = home();
      if (Math.hypot(goal.x - x, goal.y - y) < 46 * k) {
        stop();
        void fit();
      }
    };
    const stop = () => {
      part.removeEventListener('pointermove', drag);
      part.removeEventListener('pointerup', drop);
      part.removeEventListener('pointercancel', drop);
    };
    const drop = () => {
      stop();
      const goal = home();
      // A tap sends it home by itself, and so does letting go nearby.
      if (far < 6 || Math.hypot(goal.x - at.x, goal.y - at.y) < 110 * k) void fit();
      else void goTo(0, 0, 380);
    };
    part.addEventListener('pointermove', drag);
    part.addEventListener('pointerup', drop);
    part.addEventListener('pointercancel', drop);
  });
  part.addEventListener('click', (event) => event.detail === 0 && void fit()); // keyboard and screen readers

  // ---- Start -------------------------------------------------------------------------------------------------
  void document.fonts.ready.then(place);
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return; // phones resize when the address bar hides
    width = innerWidth;
    if (!busy) move(0, 0);
    place();
  });
}
