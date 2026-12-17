import { CHARACTER_PROFILES } from '../../characters/roster.mjs';

export function racePlayerName(player, index) {
  return `${player.appearance?.name || CHARACTER_PROFILES[player.character]?.name || 'Speler'} (${index + 1})`;
}

export function setupGetHimLobby({ fields, create, join, command, back, leave }) {
  const dialog = document.querySelector('#get-him-dialog');
  const find = key => dialog.querySelector(`[data-race-${key}]`);
  const field = dialog.querySelector('#get-him-field');
  const codeInput = dialog.querySelector('#get-him-code');
  const code = find('code');
  const copy = find('copy');
  const setup = find('setup'), lobby = find('lobby');
  const list = find('players'), status = find('status');
  const start = find('start'), extend = find('extend');
  const offline = location.protocol === 'file:';
  let busy = false, canStart = false, rosterText = '';

  fields.forEach(({ name }, index) => field.add(new Option(name, index)));
  find('offline').hidden = !offline;
  if (offline) for (const form of setup.querySelectorAll('form')) form.hidden = true;

  function error(message = '') {
    find('error').textContent = message;
    find('error').hidden = !message;
  }
  function setBusy(value) {
    busy = value;
    for (const button of [find('back'), find('leave'), extend, ...setup.querySelectorAll('button')]) button.disabled = busy;
    start.disabled = busy || !canStart;
  }
  find('create').addEventListener('submit', event => {
    event.preventDefault();
    if (!busy && !offline) create(Number(field.value));
  });
  find('join').addEventListener('submit', event => {
    event.preventDefault();
    if (!busy && !offline) join(codeInput.value.trim().toUpperCase());
  });
  start.onclick = () => command('start');
  extend.onclick = () => command('extend');
  find('back').onclick = () => { if (!busy) back(); };
  find('leave').onclick = leave;
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!busy) back();
  });
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Code gekopieerd';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  function update(race, host) {
    const count = race.players.filter(player => player.active).length;
    const message = race.started ? (race.finished ? 'De race is afgelopen.' : 'De race is begonnen.')
      : race.seconds > 0 ? `${count} van 4 spelers · Nog ${race.seconds} s om aan te sluiten`
      : host ? 'Niemand aangesloten. Voeg 60 seconden toe om de race weer open te zetten.'
      : 'De aanmeldtijd is voorbij.';
    if (status.textContent !== message) status.textContent = message;
    const names = race.players.map((player, index) =>
      racePlayerName(player, index) + (index === 0 ? ' · Maker' : '') +
      (index === race.index ? ' · Jij' : '') + (player.active ? '' : ' · Vertrokken'));
    if (names.join('\n') !== rosterText) {
      rosterText = names.join('\n');
      list.replaceChildren(...names.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
    }
    canStart = !race.started && count >= 2;
    start.disabled = busy || !canStart;
    start.hidden = extend.hidden = !host || race.started;
    copy.hidden = race.started;
  }
  return {
    openSetup() {
      error();
      setup.hidden = false; lobby.hidden = true;
      if (!dialog.open) dialog.showModal();
    },
    openRoom(connection, levelName) {
      error();
      setup.hidden = true; lobby.hidden = false;
      code.textContent = connection.code;
      copy.textContent = 'Kopieer code';
      find('field').textContent = levelName;
      update(connection.race, connection.role === 'host');
      if (!dialog.open) dialog.showModal();
    },
    update, error, setBusy,
    close() { dialog.close(); },
    isOpen: () => dialog.open,
    handleController(sample) {
      const panel = setup.hidden ? lobby : setup;
      const controls = [...panel.querySelectorAll('button, select, input'), find('back')]
        .filter(control => !control.disabled && control.getClientRects().length);
      for (const action of sample.pressed) {
        const index = controls.indexOf(document.activeElement);
        if (action === 'fire' || action === 'cancel') { if (!busy) back(); return; }
        if (controls[index] === field && ['left', 'right'].includes(action)) {
          const next = field.selectedIndex + (action === 'left' ? -1 : 1);
          field.selectedIndex = (next + field.length) % field.length;
          continue;
        }
        if (action === 'jump' || action === 'pause') {
          if (index === -1) controls[0]?.focus();
          else if (controls[index].matches('button')) controls[index].click();
          else if (controls[index] === field) find('create').requestSubmit();
          return;
        }
        if (action === 'left' || action === 'up') controls[(index <= 0 ? controls.length : index) - 1]?.focus();
        if (action === 'right' || action === 'pipe') controls[(index + 1) % controls.length]?.focus();
      }
    }
  };
}
