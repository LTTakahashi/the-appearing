// Makes every [data-shelf-life] figure interactive. The server already rendered the
// default age (one term), so without JavaScript the figure is complete, just static.
import { STOPS, ageLabel, ageNote, markers, slopeText, state, weeks, x } from '../lib/baseline-shelf-life';

function item(name: string, value: string): HTMLLIElement {
  const li = document.createElement('li');
  const n = document.createElement('span');
  n.className = 'bs-name';
  n.textContent = name;
  const v = document.createElement('span');
  v.className = 'bs-value meta';
  v.textContent = value;
  li.append(n, ' ', v);
  return li;
}

function update(root: HTMLElement, index: number) {
  const i = Math.min(STOPS.length - 1, Math.max(0, Math.round(index)));
  const s = state(STOPS[i]);
  const slider = root.querySelector<HTMLInputElement>('.bs-slider');
  if (slider) {
    if (slider.value !== String(i)) slider.value = String(i);
    slider.setAttribute('aria-valuetext', ageLabel(s.age));
  }

  const age = root.querySelector('.bs-age');
  if (age) age.textContent = weeks(s.age);
  const note = root.querySelector('.bs-age-note');
  if (note) note.textContent = ageNote(s.age) ? ` · ${ageNote(s.age)}` : '';
  const summary = root.querySelector('.bs-summary');
  if (summary && summary.textContent !== s.summary) summary.textContent = s.summary;

  root.querySelector('.bs-usable')?.replaceChildren(...s.usable.map((u) => item(u.label, `slope ${slopeText(u.slope)}`)));
  root.querySelector('.bs-expired')?.replaceChildren(...s.expired.map((e) => item(e.label, `expired at ${weeks(e.expiry!)}`)));
  root.querySelector('.bs-none')?.classList.toggle('is-hidden', s.expired.length > 0);

  const gx = String(Number(x(s.age).toFixed(1)));
  const guide = root.querySelector('.bs-guide');
  guide?.setAttribute('x1', gx);
  guide?.setAttribute('x2', gx);
  for (const m of markers(s.age)) {
    const dot = root.querySelector<SVGCircleElement>(`.bs-marker[data-key="${m.key}"]`);
    if (!dot) continue;
    dot.setAttribute('cx', String(m.cx));
    dot.setAttribute('cy', String(m.cy));
    dot.classList.toggle('is-usable', m.usable);
    dot.classList.toggle('is-expired', !m.usable);
  }
}

document.querySelectorAll<HTMLElement>('[data-shelf-life]').forEach((root) => {
  const slider = root.querySelector<HTMLInputElement>('.bs-slider');
  slider?.addEventListener('input', () => update(root, Number(slider.value)));
});
