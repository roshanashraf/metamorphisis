type Segment = 'all' | 'ok' | 'fail' | 'traveller' | 'operator';

const COPY: Record<Segment, { value: string; line: string }> = {
  all: {
    value: '100 bookings',
    line: '80 fulfilled · 17 cancelled by bookers · 3 denied by operators.',
  },
  ok: { value: '80', line: 'Fulfilled.' },
  fail: { value: '20', line: 'Unfulfilled bookings.' },
  traveller: { value: '17', line: 'Cancelled by bookers.' },
  operator: { value: '3', line: 'Denied by operators.' },
};

export function mountPickupNumbers() {
  const root = document.querySelector('[data-pickup-numbers]');
  if (!(root instanceof HTMLElement)) return () => {};

  const value = root.querySelector<HTMLElement>('[data-pickup-numbers-value]');
  const line = root.querySelector<HTMLElement>('[data-pickup-numbers-line]');
  const controls = [...root.querySelectorAll<HTMLElement>('[data-segment]')];

  if (!value || !line || !controls.length) return () => {};

  function setSegment(segment: Segment) {
    root.dataset.segment = segment;
    const text = COPY[segment];
    value.textContent = text.value;
    line.textContent = text.line;
    for (const control of controls) {
      const active = control.dataset.segment === segment;
      if (control instanceof HTMLButtonElement) control.setAttribute('aria-pressed', String(active));
    }
  }

  function onEnter(event: Event) {
    const target = event.currentTarget;
    if (!(target instanceof HTMLElement)) return;
    const segment = target.dataset.segment as Segment | undefined;
    if (!segment || !(segment in COPY)) return;
    setSegment(segment);
  }

  function onLeave() {
    setSegment('all');
  }

  for (const control of controls) {
    control.addEventListener('mouseenter', onEnter);
    control.addEventListener('focusin', onEnter);
    control.addEventListener('mouseleave', onLeave);
    control.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return;
      onLeave();
    });
  }

  root.addEventListener('mouseleave', (event) => {
    if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return;
    onLeave();
  });

  setSegment('all');

  return () => {
    for (const control of controls) {
      control.removeEventListener('mouseenter', onEnter);
      control.removeEventListener('focusin', onEnter);
      control.removeEventListener('mouseleave', onLeave);
    }
    root.removeAttribute('data-segment');
  };
}