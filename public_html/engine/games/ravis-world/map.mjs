import { RAVI_FIELDS, raviScoreUnit } from './fields.mjs';

const storageKey = 'bravios-ravis-world-v1';
const directions = {
  ArrowLeft: 'left', KeyA: 'left', ArrowUp: 'up', KeyW: 'up',
  ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down'
};

function loadProgress() {
  const clean = { position: 0, completed: [], records: {}, count: 1 };
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (!stored) return clean;
    if (Array.isArray(stored.completed)) {
      for (const { id } of RAVI_FIELDS) {
        if (!stored.completed.includes(id)) break;
        clean.completed.push(id);
      }
    }
    clean.position = Number.isInteger(stored.position) ? Math.max(0, Math.min(stored.position, clean.completed.length, RAVI_FIELDS.length - 1)) : 0;
    clean.count = stored.count === 2 ? 2 : 1;
    for (const { id } of RAVI_FIELDS) {
      const record = stored.records?.[id];
      if (Number.isSafeInteger(record) && record > 0) clean.records[id] = record;
    }
  } catch { /* The world can still be played without browser storage. */ }
  return clean;
}

export function setupRaviMap({ launch, leave, chooseCharacter, characterName, portrait }) {
  const progress = loadProgress();
  const dialog = document.querySelector('#ravi-map');
  const terrain = dialog.querySelector('.ravi-terrain');
  const pathLayer = terrain.querySelector('svg');
  const status = dialog.querySelector('[data-ravi-status]');
  const hint = dialog.querySelector('[data-ravi-hint]');
  const name = dialog.querySelector('[data-ravi-name]');
  const controls = dialog.querySelector('[data-ravi-controls]');
  const start = dialog.querySelector('[data-ravi-enter]');
  const characters = [...dialog.querySelectorAll('[data-ravi-character]')];
  const home = dialog.querySelector('[data-ravi-home]');
  const counts = [...dialog.querySelectorAll('[data-ravi-count]')];
  const traveller = document.createElement('img');
  traveller.className = 'adventure-hero';
  traveller.alt = '';
  terrain.append(traveller);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let walking = false, animation = 0, journey = 0;
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { /* Keep progress for the current visit. */ }
  };
  const point = (a, b) => ({ x: (a.x + b.x) / 2 + 4, y: (a.y + b.y) / 2 + 3 });
  const paths = RAVI_FIELDS.slice(1).map((b, i) => {
    const a = RAVI_FIELDS[i], c = point(a, b);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`);
    pathLayer.append(path);
    return path;
  });
  const nodes = RAVI_FIELDS.map((field, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'adventure-node';
    button.dataset.raviField = field.id;
    button.style.left = `${field.x}%`;
    button.style.top = `${field.y}%`;
    button.setAttribute('aria-label', `Veld ${field.id}. ${field.name}`);
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = field.icon;
    const number = document.createElement('b');
    number.textContent = field.id;
    button.append(icon, number);
    button.addEventListener('click', () => {
      if (progress.position === index && !walking) start.focus();
      else travel(index);
    });
    terrain.append(button);
    return button;
  });
  function place(x, y) {
    traveller.style.left = `${x}%`;
    traveller.style.top = `${y}%`;
  }
  function refresh() {
    const field = RAVI_FIELDS[progress.position], record = progress.records[field.id];
    status.textContent = `${progress.completed.length} van de ${RAVI_FIELDS.length} velden gehaald · Reis met de pijltjes of de controllerstick`;
    nodes.forEach((button, index) => {
      button.disabled = walking || index > progress.completed.length;
      button.classList.toggle('completed', progress.completed.includes(RAVI_FIELDS[index].id));
      button.classList.toggle('selected', index === progress.position);
      button.setAttribute('aria-current', index === progress.position ? 'location' : 'false');
      button.title = index > progress.completed.length ? 'Speel eerst het vorige veld uit' : RAVI_FIELDS[index].name;
    });
    paths.forEach((path, index) => path.classList.toggle('open', progress.completed.includes(RAVI_FIELDS[index].id)));
    name.textContent = `${field.id}. ${field.name}`;
    const unit = raviScoreUnit(field.id);
    hint.textContent = walking ? 'Onderweg…' : field.hint + (record ? ` Record: ${record} ${unit}.` : '');
    counts.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.raviCount) === progress.count)));
    controls.textContent = progress.count === 2
      ? 'Speler 1: pijltjestoetsen. Speler 2: WASD. Je kunt ook twee controllers gebruiken.'
      : 'Pijltjestoetsen of WASD: bewegen. Omhoog of spatie: springen. Omlaag: bukken of een buis in.';
    characters.forEach((button, index) => {
      button.hidden = index >= progress.count;
      if (!button.hidden) button.textContent = `${progress.count === 2 ? `P${index + 1} · ` : ''}${characterName(index)}`;
    });
    start.disabled = walking;
    start.textContent = progress.completed.includes(field.id) ? 'Speel opnieuw ▶' : 'Ga het veld in ▶';
    if (!walking) place(field.x, field.y);
  }
  function travel(to) {
    if (walking || to < 0 || to > Math.min(progress.completed.length, nodes.length - 1) || to === progress.position) return;
    walking = true;
    refresh();
    const token = ++journey, direction = Math.sign(to - progress.position);
    let from = progress.position;
    function leg() {
      const a = RAVI_FIELDS[from], b = RAVI_FIELDS[from + direction], c = point(a, b);
      let begun;
      function frame(now) {
        if (token !== journey) return;
        begun ??= now;
        const t = reduceMotion.matches ? 1 : Math.min(1, (now - begun) / 390), u = 1 - t;
        place(u * u * a.x + 2 * u * t * c.x + t * t * b.x, u * u * a.y + 2 * u * t * c.y + t * t * b.y);
        if (t < 1) { animation = requestAnimationFrame(frame); return; }
        from += direction;
        if (from !== to) { leg(); return; }
        progress.position = to;
        walking = false;
        save(); refresh(); start.focus({ preventScroll: true });
      }
      animation = requestAnimationFrame(frame);
    }
    leg();
  }
  function move(direction) {
    if (direction === 'left' || direction === 'right') {
      travel(progress.position + (direction === 'left' ? -1 : 1));
      return;
    }
    const from = RAVI_FIELDS[progress.position];
    const sign = direction === 'up' ? -1 : 1;
    const available = RAVI_FIELDS.slice(0, progress.completed.length + 1);
    const best = available.filter(field => (field.y - from.y) * sign > 0)
      .sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0];
    if (best) travel(available.indexOf(best));
  }
  function setCount(count) { progress.count = count; save(); refresh(); }
  counts.forEach(button => button.addEventListener('click', () => setCount(Number(button.dataset.raviCount))));
  characters.forEach((button, index) => button.addEventListener('click', () => chooseCharacter(index, () => {
    traveller.src = portrait();
    refresh();
  })));
  home.addEventListener('click', () => { dialog.close(); leave(); });
  start.addEventListener('click', () => {
    if (walking) return;
    dialog.close();
    launch(RAVI_FIELDS[progress.position].id, progress.count);
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); });
  dialog.addEventListener('close', () => { journey++; cancelAnimationFrame(animation); walking = false; });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = directions[event.code];
    if (direction) {
      event.preventDefault(); event.stopPropagation();
      if (!event.repeat) move(direction);
    } else if (['Enter', 'Space'].includes(event.code) && !event.target.closest('button')) {
      event.preventDefault(); if (!event.repeat) start.click();
    } else if (event.code === 'Escape' && !event.repeat) {
      event.preventDefault(); home.click();
    }
  });
  return {
    isOpen: () => dialog.open,
    completed: () => progress.completed.length,
    open() {
      traveller.src = portrait();
      refresh();
      dialog.showModal();
      start.focus({ preventScroll: true });
    },
    settle(id, completed, score) {
      const index = RAVI_FIELDS.findIndex(field => field.id === id);
      if (completed && index === progress.completed.length) progress.completed.push(id);
      if (score > (progress.records[id] || 0)) progress.records[id] = score;
      save();
    },
    handleController({ pressed }) {
      for (const action of pressed) {
        if (['left', 'right', 'up', 'pipe'].includes(action)) move(action === 'pipe' ? 'down' : action);
        if (action === 'jump' || action === 'pause') start.click();
        if (action === 'fire') setCount(3 - progress.count);
        if (action === 'mount') characters[0].click();
        if (action === 'run') home.click();
        if (!dialog.open) break;
      }
    }
  };
}
