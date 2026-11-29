type Segment = 'all' | 'ok' | 'traveller' | 'operator';

const COPY: Record<Segment, { value: string; sub: string; line: string }> = {
  all: {
    value: '100',
    sub: 'bookings',
    line: '17 cancelled by bookers. 3 declined by operators.',
  },
  ok: {
    value: '80',
    sub: 'completed',
    line: '80 completed the trip.',
  },
  traveller: {
    value: '17',
    sub: 'cancelled',
    line: '17 cancelled by bookers.',
  },
  operator: {
    value: '3',
    sub: 'declined',
    line: '3 declined by operators.',
  },
};

const GROUP: Record<Segment, string[]> = {
  all: [],
  ok: ['ok'],
  traveller: ['traveller'],
  operator: ['operator'],
};

export function mountPickupNumbers() {
  const root = document.querySelector('[data-pickup-numbers]');
  if (!(root instanceof HTMLElement)) return () => {};

  const value = root.querySelector<HTMLElement>('[data-pickup-numbers-value]');
  const sub = root.querySelector<HTMLElement>('[data-pickup-numbers-sub]');
  const line = root.querySelector<HTMLElement>('[data-pickup-numbers-line]');
  const controls = [...root.querySelectorAll<Element>('[data-segment]')];
  const slices = [...root.querySelectorAll<SVGElement>('[data-slice]')];

  if (!value || !sub || !line || !controls.length) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ac = new AbortController();
  const { signal } = ac;

  function setSegment(segment: Segment) {
    root.dataset.segment = segment;
    const text = COPY[segment];
    value.textContent = text.value;
    sub.textContent = text.sub;
    line.textContent = text.line;
    const active = new Set(GROUP[segment]);
    for (const control of controls) {
      const on = control.getAttribute('data-segment') === segment;
      if (control instanceof HTMLButtonElement) control.setAttribute('aria-pressed', String(on));
    }
    for (const slice of slices) {
      const id = slice.getAttribute('data-segment') ?? '';
      const pop = !motion.matches && active.has(id) ? slice.getAttribute('data-pop') ?? '' : '';
      slice.setAttribute('transform', pop);
    }
  }

  function readSegment(target: EventTarget | null) {
    if (!(target instanceof Element)) return null;
    const control = target.closest('[data-segment]');
    if (!(control instanceof Element) || !root.contains(control)) return null;
    const segment = control.getAttribute('data-segment') as Segment | null;
    if (!segment || !(segment in COPY)) return null;
    return segment;
  }

  root.addEventListener(
    'pointerover',
    (event) => {
      const segment = readSegment(event.target);
      if (segment) setSegment(segment);
    },
    { signal },
  );

  root.addEventListener(
    'pointerout',
    (event) => {
      if (!readSegment(event.target)) return;
      const next = event.relatedTarget;
      if (next instanceof Node && root.contains(next) && readSegment(next)) return;
      setSegment('all');
    },
    { signal },
  );

  root.addEventListener(
    'focusin',
    (event) => {
      const segment = readSegment(event.target);
      if (segment) setSegment(segment);
    },
    { signal },
  );

  root.addEventListener(
    'focusout',
    (event) => {
      const next = event.relatedTarget;
      if (next instanceof Node && root.contains(next) && readSegment(next)) return;
      setSegment('all');
    },
    { signal },
  );

  setSegment('all');

  return () => {
    ac.abort();
    root.removeAttribute('data-segment');
    for (const slice of slices) slice.removeAttribute('transform');
  };
}
