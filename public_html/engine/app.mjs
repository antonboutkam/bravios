import { RAVI_FIELDS, raviScoreUnit } from './games/ravis-world/fields.mjs';
import { createRaviGame, stepRaviGame } from './games/ravis-world/game.mjs';
import { setupRaviMap } from './games/ravis-world/map.mjs';
import { updateVitalsHUD, updateHUDCounters, setHUDText, setHUDHidden, setHUDAttribute } from './vitals-hud.mjs?v=docked-hud-1';
import { setupImageErrors } from './image-errors.mjs';
import { loadCharacterCallbacks } from './characters/callbacks.mjs';
import {structureProfile,structureIs,structureTiles,structureFootprint} from './structures/runtime.mjs';
import { wonderEncounterHint } from './wonder-foes.mjs?v=1';
import { WONDERLAND_FIELDS, wonderlandState, wonderlandUnlocked, completeWonderland, wonderlandLevel, prepareWonderlandGame } from './wonderland.mjs?v=3';
import { setupWonderlandMap } from './wonderland-map.mjs?v=2';
import { wonderlandStatus } from './wonder-magic.mjs?v=14';
import { setupSmallGames } from './games/shell.mjs?v=get-him-1';
import { racePlayerName, setupGetHimLobby } from './games/get-him/lobby.mjs';
import { drawMiniPreview } from './games/preview.mjs';
import { createPlatformEncounters } from './games/platformer/encounters.mjs';
import { participantRoster, CHARACTER_PROFILES, DEFAULT_CHARACTER, nextCharacter } from './characters/roster.mjs';
import { normalizeWorlds, saveWorldNodeLevel, getOrCreateExampleWorld3D } from './worlds.mjs?v=haunted-1';
import { requires3D, canEnter3D, assert3DCharacter } from './games/platformer3d/access.mjs';
import { setupWorldEditor } from './world-editor.mjs?v=haunted-1';
import { ADVENTURE_FIELDS, adventureState, adventureUnlocked, completeAdventure, adventureLevel, prepareAdventureGame } from './adventurers.mjs?v=5';
import { setupAdventureMap } from './adventure-map.mjs?v=4';
import { isWaterTheme } from './sea-life.mjs?v=4';
import { canEditDesign, saveEnemyDesign, pruneEnemyDesigns } from './enemy-design.mjs?v=5';
import { setupEnemyEditor } from './enemy-editor.mjs?v=haunted-1';
import { normalizeAppearance, normalizeCharacters, setupCharacterMaker, characterPortrait, loadCharacterArt, releaseCharacterComposites } from './character-maker.mjs?v=3';
import { beltNearCell, validateBelts } from './mechanisms.mjs?v=2';
import { TILE, ROWS, ITEMS, PIPE_TYPES, THEMES, PALETTE_GROUPS, rocketCountdown, nearbyShell, pipeUnderPlayer, challengeResult, clone, randomLevel, blankLevel, exampleLevel, validateLevel, positions, resizeLevel, resizeUnderground, createGame, stepGame, seedTerrainLevel } from './engine.mjs?v=ravis-world-1';
import { CAMPAIGN_FIELDS, CRAZY_FIELDS, TOGETHER_FIELDS, campaignLevel, crazyLevel, togetherLevel } from './levels.mjs?v=15';
import { drawTile, drawWorld, preview, CHARACTER_NAMES, assetURL, loadCrazyBackgrounds, hero, releasePlatformSprites } from './art.mjs?v=ravis-world-1';
import { loadLook } from './look.mjs?v=9';
import { normalizeLibrary, savedLevelDetail } from './storage.mjs?v=haunted-1';
import { CollectionSync, mergeCollections } from './collection-client.mjs?v=haunted-1';
import { publicURL } from './paths.mjs';
import { createCoopGame, createGetHimGame, stepCoopGame, packCoopGame, unpackCoopGame, remoteControls } from './coop.mjs?v=soundpack-1';
import { roomRequest, RoomConnection } from './network.mjs';
import { RenderQuality, FrameRateMeter, SceneEffects, followCamera, keyCameraFrame, viewportRenderSize, viewportWorldPoint, regularGameZoom } from './presentation.mjs?v=13';
import { GamepadInput, emptyGamepadControls } from './gamepad.mjs?v=5';
import { BackgroundRaster, DepthPanelCache } from './depth-backgrounds.mjs?v=9';
import { START_PORTRAITS } from './start-art.mjs';
import { GameAudio, worldMusic } from './audio.mjs';

setupImageErrors();
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const canvas = $('#world'), ctx = canvas.getContext('2d'), scroll = $('#world-scroll');
const worldSpace = $('#world-space');
const raviPage = /\/(ravis-world|rw)(?:\/(?:index\.php)?)?$/.test(location.pathname);
document.body.classList.toggle('ravi-only', raviPage);
if (raviPage) document.title = "Ravi's world · Bravios";
const raviSecondView = $('#ravi-second-view');
const raviSecondCanvas = raviSecondView.querySelector('canvas');
const raviSecondContext = raviSecondCanvas.getContext('2d');
let raviField = null, raviRoster = null, raviSecondChoice = null, raviSecondCamera = 0;
let renderResolution = 1, screenDensity = 1, worldDisplayWidth = 1, worldDisplayHeight = 1;
const STORAGE = 'super-bouwclub-v1';
let level = seedTerrainLevel(exampleLevel()), library = [], selected = 1, tool = 'paint', category = 'all', grid = true;
let expandedGroup = null, beltStart = null;
const groupSelections = Object.fromEntries(PALETTE_GROUPS.map(g => [g.id, g.items[0]]));
let wonderland = wonderlandState(), wonderlandIndex = null;
let adventure = adventureState(), adventureIndex = null, adventureLaunching = false, adventureGameOver = false;
let worlds = [], selectedWorldId = null, worldEditing = null, worldPlaying = null, worldDraftBackup = null;
let playLevel = null, campaignIndex = null, campaignProgress = 0, campaignCompleted = false;
let campaignKind = 'regular', crazyProgress = 0, crazyCompleted = false;
let gameZoom = 110;
const currentFields = () => campaignKind === 'crazy' ? CRAZY_FIELDS : CAMPAIGN_FIELDS;
const currentCampaignLevel = index => campaignKind === 'crazy' ? crazyLevel(index) : campaignLevel(index);
function activeLevel() { return game?.sceneLevel || networkLevel || playLevel || level; }
let game = null, hover = null, stroke = null, paletteDrag = null, undoStack = [], redoStack = [], toastTimer, saveTimer;
const audio = new GameAudio();
let audioUnderwater = false, roomAudioSequence = 0, heardRoomAudio = 0;
const roomAudioCues = [];
let input = { left: false, right: false, jump: false, run: false, fire: false, mount: false, pipe: false, special: false }, keys = new Set(), touchKeys = new Map();
const controller = new GamepadInput();
const secondMiniController = new GamepadInput();
let controllerInput = emptyGamepadControls();
let raviSecondPad = emptyGamepadControls();
const pendingActions = new Set();
const raviSecondActions = new Set();
const raviSecondKeys = { KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'pipe', ShiftLeft: 'run', KeyQ: 'special' };
const actionKeys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyF: 'fire', KeyX: 'fire', KeyR: 'mount', ArrowDown: 'pipe', KeyS: 'pipe', KeyE: 'special', KeyC: 'special' };
let lastTime = 0, accumulator = 0, pendingConfirmation = null, lastHudTime = -1;
const sceneEffects = new SceneEffects();
const frameRateMeter = new FrameRateMeter(), frameRateOutput = $('#frame-rate');
const renderQuality = new RenderQuality();
let renderProbe = new URLSearchParams(location.search).get('renderprobe') === '1';
let depthLayers = true;
let lightBackground = true;
let backgroundResolutionScale = .5;
const gameBackgroundRaster = new BackgroundRaster();
const gameDepthCache = new DepthPanelCache(1);
const optionalDepthPanels = { get: (...args) => gameDepthCache.getOrNull(...args) };
let probeResolutionScale = 1;
frameRateOutput.hidden = !renderProbe && new URLSearchParams(location.search).get('fps') !== '1';
const renderProbeControls = $('#render-probe-controls'), depthLayersButton = $('#toggle-depth-layers');
let renderProbeCost = { logicMs: 0, drawMs: 0 };
renderProbeControls.hidden = frameRateOutput.hidden;
function toggleDepthLayers() {
  renderProbe = true; depthLayers = !depthLayers;
  if (!depthLayers) gameDepthCache.dispose();
  renderQuality.reset(); frameRateMeter.reset();
  frameRateOutput.hidden = false; renderProbeControls.hidden = false;
  depthLayersButton.textContent = `Dieptelagen: ${depthLayers ? 'aan' : 'uit'} (F9)`;
  depthLayersButton.setAttribute('aria-pressed', String(depthLayers));
  frameRateOutput.textContent = `FPS meten… · dieptelagen ${depthLayers ? 'aan' : 'uit'}`;
}
depthLayersButton.addEventListener('click', () => { toggleDepthLayers(); canvas.focus({ preventScroll: true }); });
$('#toggle-depth-cache').addEventListener('change', event => {
  const selectedScale = Number(event.target.value);
  if (![1,.5,.35,.25].includes(selectedScale)) return;
  renderProbe = true; backgroundResolutionScale = selectedScale; lightBackground = selectedScale < 1;
  gameBackgroundRaster.resolutionScale = selectedScale;
  gameDepthCache.dispose(); gameBackgroundRaster.dispose(); renderQuality.reset(); frameRateMeter.reset();
  frameRateOutput.textContent = 'FPS meten…'; canvas.focus({ preventScroll: true });
});
$('#toggle-probe-resolution').addEventListener('change', event => {
  const selectedScale = Number(event.target.value);
  if (![1,.95,.9,.85,.75,.5].includes(selectedScale)) return;
  renderProbe = true; probeResolutionScale = selectedScale;
  renderQuality.reset(); frameRateMeter.reset(); resizeWorldRaster();
  frameRateOutput.textContent = 'FPS meten…'; canvas.focus({ preventScroll: true });
});
document.addEventListener('visibilitychange', () => { frameRateMeter.reset(); renderQuality.reset(); updateWorldAudio(); if (document.hidden) { gameDepthCache.dispose(); gameBackgroundRaster.dispose(); } });
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let cameraPosition = 0, keyCameraOrigin = null, viewedRoom = null;
let storageProblem = false;
let currentLevelId = null, standaloneDraft = true, worldDraftBackupId = null, restoredDraft = false;
let collectionSync = null, collectionStatus = '', collectionStarted = false;
let localCollectionSaved = true;
const worldVersions = new Map();
let character = DEFAULT_CHARACTER, customCharacters = [], selectedCustomCharacter = null;
const selectedAppearance = () => customCharacters.find(entry => entry.id === selectedCustomCharacter)?.appearance || null;
const characterPortraits = {};
let room = null, networkLevel = null, remotePacket = {}, remoteTaps = {}, guestPresent = false, roomBusy = false;
const tapCounts = { jump: 0, fire: 0, mount: 0, pipe: 0, special: 0 };
let lastRoomFrame = -1;
try {
  const raw = localStorage.getItem(STORAGE);
  if (raw) {
    const stored = JSON.parse(raw);
    gameZoom = regularGameZoom(stored.gameZoom);
    try { level = validateLevel(stored.draft); restoredDraft = true; } catch { storageProblem = true; }
    library = normalizeLibrary(stored.levels);
    currentLevelId = library.some(entry => entry.id === stored.currentLevelId) ? stored.currentLevelId : null;
    standaloneDraft = stored.standaloneDraft !== false;
    worldDraftBackupId = stored.worldDraftBackupId || null;
    if (Object.hasOwn(CHARACTER_NAMES, stored.character)) character = stored.character;
    if (Number.isInteger(stored.campaignProgress) && stored.campaignProgress >= 0 && stored.campaignProgress < CAMPAIGN_FIELDS.length) campaignProgress = stored.campaignProgress;
    customCharacters = normalizeCharacters(stored.customCharacters);
    selectedCustomCharacter = customCharacters.some(entry => entry.id === stored.selectedCustomCharacter) ? stored.selectedCustomCharacter : null;
    campaignCompleted = stored.campaignCompleted === true;
    if (Number.isInteger(stored.crazyProgress) && stored.crazyProgress >= 0 && stored.crazyProgress < CRAZY_FIELDS.length) crazyProgress = stored.crazyProgress;
    crazyCompleted = stored.crazyCompleted === true;
    adventure = adventureState(stored.adventure);
    wonderland = wonderlandState(stored.wonderland);
    worlds = normalizeWorlds(stored.worlds);
    selectedWorldId = worlds.find(w => w.id === stored.selectedWorldId)?.id || worlds[0]?.id || null;
    if (restoredDraft && stored.worldEditing && worlds.find(w => w.id === stored.worldEditing.worldId)?.nodes.some(n => n.id === stored.worldEditing.nodeId && n.level)) {
      try {
        worldDraftBackup = validateLevel(stored.worldDraftBackup);
        worldEditing = { worldId: stored.worldEditing.worldId, nodeId: stored.worldEditing.nodeId };
        standaloneDraft = false;
      } catch { worldDraftBackup = null; }
    }
  }
} catch { storageProblem = true; }
for (const world of worlds) worldVersions.set(world.id, JSON.stringify(world));
if (restoredDraft && !worldEditing && standaloneDraft) {
  currentLevelId ||= library.find(entry => JSON.stringify(entry.level) === JSON.stringify(level))?.id || null;
  if (!currentLevelId && library.length < 100) {
    currentLevelId = globalThis.crypto?.randomUUID?.() || `field-${Date.now()}`;
    library.unshift({ id: currentLevelId, saved: Date.now(), level: clone(level) });
  }
}
function setCollectionStatus(state, error = '') {
  collectionStatus = state === 'saved' ? localCollectionSaved ? 'Bewaard op dit apparaat en op de server' : 'Op de server bewaard · lokale opslag is vol of geblokkeerd' : state === 'saving' ? localCollectionSaved ? 'Op dit apparaat bewaard · server bewaren…' : 'Server bewaren… · lokale opslag is vol of geblokkeerd' : localCollectionSaved ? `Alleen op dit apparaat bewaard · ${error || 'offline'}` : `Bewaren lukt niet · ${error || 'download je veld of wereld'}`;
  for (const output of $$('[data-collection-status]')) output.textContent = collectionStatus;
  $('#save-status').textContent = collectionStatus;
}
function collectionData() { return { levels: library, worlds }; }
async function startCollectionSync() {
  if (collectionStarted) return;
  collectionStarted = true;
  if (!/^https?:$/.test(location.protocol) || /\/speel\.html$/.test(location.pathname)) { setCollectionStatus('offline'); return; }
  try {
    const key = 'bravios-collection-key';
    let token = localStorage.getItem(key);
    if (!/^[a-f0-9]{64}$/.test(token || '')) {
      token = [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(key, token);
    }
    collectionSync = new CollectionSync({ endpoint: publicURL('engine/collection.php'), token, status: setCollectionStatus });
    const fetched = await collectionSync.start(collectionData());
    // Include edits made while the read request was in flight before comparing dates.
    syncCollectionDrafts();
    const merged = mergeCollections(collectionData(), fetched);
    // A bad remote entry must never discard good local entries.
    if (normalizeLibrary(merged.levels).length !== merged.levels.length || normalizeWorlds(merged.worlds).length !== merged.worlds.length) throw new Error('De servercollectie bevat ongeldige gegevens. Download eerst een kopie.');
    library = normalizeLibrary(merged.levels); worlds = normalizeWorlds(merged.worlds);
    if (currentLevelId && !worldEditing) level = clone(library.find(entry => entry.id === currentLevelId)?.level || level);
    if (worldEditing) level = clone(worlds.find(w => w.id === worldEditing.worldId)?.nodes.find(n => n.id === worldEditing.nodeId)?.level || level);
    selectedWorldId = worlds.find(w => w.id === selectedWorldId)?.id || worlds[0]?.id || null;
    worldVersions.clear(); for (const world of worlds) worldVersions.set(world.id, JSON.stringify(world));
    persist(); worldEditor.refreshMenu(); updateUI();
  } catch (error) { if (collectionSync) collectionSync.ready = false; setCollectionStatus('error', error.message); }
}
function saveCurrentField() {
  if (worldEditing || !standaloneDraft) return true;
  let entry = library.find(item => item.id === currentLevelId);
  if (!entry) {
    if (library.length >= 100) { toast('Mijn velden is vol. Download of verwijder eerst een veld. Je huidige bouwveld blijft lokaal bewaard.'); return false; }
    currentLevelId = globalThis.crypto?.randomUUID?.() || `field-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    entry = { id: currentLevelId, saved: Date.now(), level: clone(level) }; library.unshift(entry);
  } else if (JSON.stringify(entry.level) !== JSON.stringify(level)) { entry.level = clone(level); entry.saved = Date.now(); }
  return true;
}
function toast(message) {
  clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4300);
}
function persist() {
  clearTimeout(saveTimer);
  try {
    syncCollectionDrafts();
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ draft: level, levels: library, currentLevelId, standaloneDraft, worldDraftBackupId, character, customCharacters, selectedCustomCharacter, campaignProgress, campaignCompleted, crazyProgress, crazyCompleted, adventure, wonderland, worlds, selectedWorldId, worldEditing, worldDraftBackup, gameZoom }));
      localCollectionSaved = true;
    } catch {
      localCollectionSaved = false;
      setCollectionStatus('error', collectionSync?.ready ? 'Server bewaren…' : 'download je veld of wereld');
    }
    $('#save-status').textContent = collectionStatus || 'Bewaard op dit apparaat';
    if (collectionSync?.ready) void collectionSync.save(collectionData());
    return localCollectionSaved || !!collectionSync?.ready;
  } catch {
    $('#save-status').textContent = worlds.length ? 'Bewaren lukt niet · download je wereld en level' : 'Bewaren lukt niet · download je level';
    toast(worlds.length ? 'Bewaren in deze browser lukt niet. Download je wereld en je losse level als bestanden.' : 'Bewaren in deze browser lukt niet. Download je level als bestand.');
    return false;
  }
}
function scheduleSave() {
  $('#save-status').textContent = 'Even bewaren…'; clearTimeout(saveTimer); saveTimer = setTimeout(persist, 350);
}
function remember() { undoStack.push(clone(level)); if (undoStack.length > 70) undoStack.shift(); redoStack = []; }
function changed(saveField = true) { if (saveField) { standaloneDraft = !worldEditing; saveCurrentField(); } updateUI(); scheduleSave(); }
function syncWorldDraft() {
  if (!worldEditing) return;
  const world = worlds.find(w => w.id === worldEditing.worldId);
  if (world?.nodes.some(n => n.id === worldEditing.nodeId)) saveWorldNodeLevel(world, worldEditing.nodeId, level);
}
function syncCollectionDrafts() {
  syncWorldDraft();
  for (const world of worlds) {
    if (worldVersions.get(world.id) !== JSON.stringify(world)) world.updated = Date.now();
    worldVersions.set(world.id, JSON.stringify(world));
  }
}
function replaceLevel(next, { id = null, standalone = true } = {}) {
  persist(); worldEditing = null; worldDraftBackup = null;
  currentLevelId = id; standaloneDraft = standalone;
  beltStart = null; stopGame(); remember(); level = clone(next); hover = null; scroll.scrollLeft = 0; changed(standalone); scroll.scrollTop = worldDisplayHeight;
}
function resizeWorldRaster() {
  const pixelsPerUnit = worldDisplayWidth / (activeLevel().width * TILE);
  const raster = viewportRenderSize(scroll.clientWidth, scroll.clientHeight, pixelsPerUnit, Math.min(window.devicePixelRatio || 1, renderQuality.maxDensity), probeResolutionScale);
  renderResolution = raster.scale; screenDensity = raster.density;
  if (canvas.width !== raster.width) canvas.width = raster.width;
  if (canvas.height !== raster.height) canvas.height = raster.height;
  canvas.style.width = `${scroll.clientWidth}px`;
  canvas.style.height = `${scroll.clientHeight}px`;
}
function updateUI() {
  document.body.classList.toggle('playing', !!game);
  document.body.classList.toggle('ravi-playing', !!game?.ravi);
  document.body.classList.toggle('ravi-split', !!(game?.ravi && game.players));
  raviSecondView.hidden = $('#ravi-second-touch').hidden = !(game?.ravi && game.players);
  $('#back-to-world').hidden = !game?.ravi && !worldEditing && !worldPlaying;
  $('#world-menu-edit').disabled = !!room || roomBusy;
  $('#world-menu-play').disabled = !!room || roomBusy || !worlds.find(w => w.id === selectedWorldId)?.nodes.some(n => n.level);
  const displayLevel = activeLevel();
  // Keep characters and tiles at the same size when the HUD reserves screen space.
  const pixelsPerUnit = $('#world-shell').clientHeight / (ROWS * TILE) * (game && campaignIndex !== null && campaignKind === 'regular' ? gameZoom / 100 : 1);
  worldDisplayWidth = displayLevel.width * TILE * pixelsPerUnit;
  worldDisplayHeight = displayLevel.tiles.length * TILE * pixelsPerUnit;
  worldSpace.style.width = `${Math.max(scroll.clientWidth, worldDisplayWidth)}px`;
  worldSpace.style.height = `${Math.max(scroll.clientHeight, worldDisplayHeight)}px`;
  resizeWorldRaster();
  $('#level-name').value = level.name;
  for (const [selector, value] of [['#level-width', level.width], ['#level-height', level.tiles.length - (level.undergroundDepth || 0)], ['#level-depth', level.undergroundDepth || 0]]) {
    const select = $(selector);
    if (![...select.options].some(option => Number(option.value) === value)) select.add(new Option(`${value} blokjes`, String(value)));
    select.value = String(value);
  }
  for (const option of $('#level-height').options) option.disabled = Number(option.value) + (level.undergroundDepth || 0) > 64;
  for (const option of $('#level-depth').options) option.disabled = Number(option.value) + level.tiles.length - (level.undergroundDepth || 0) > 64;
  $('#world-height').textContent = level.tiles.length;
  $('#vertical-position-slider').hidden = displayLevel.tiles.length === ROWS;
  $('#vertical-position-slider').max = Math.max(0, worldDisplayHeight - scroll.clientHeight);
  $('#vertical-position-slider').value = scroll.scrollTop;
  $('#world-width').textContent = level.width;
  $('#theme-label').textContent = THEMES[level.theme];
  $('#library-count').textContent = library.length + worlds.reduce((count, world) => count + world.nodes.filter(node => node.level).length, 0);
  $('#campaign-progress').textContent = campaignCompleted ? 'Alle 10 velden uitgespeeld! Speel ze gerust opnieuw.' : `Verder bij veld ${campaignProgress + 1} van 10`;
  $('#crazy-progress').textContent = crazyCompleted ? 'Alle 10 gekke velden uitgespeeld! Speel ze gerust opnieuw.' : `Verder bij gek veld ${crazyProgress + 1} van 10`;
  for (const button of $$('[data-campaign], [data-crazy], [data-together], [data-together-room], #campaign-start, #crazy-start, #adventure-start')) button.disabled = !!game || roomBusy;
  const displayCharacter = room ? game.player.character : character;
  const appearance = room ? game.player.appearance : selectedAppearance();
  const displayName = appearance?.name || CHARACTER_NAMES[displayCharacter];
  $('#character-avatar').src = characterPortrait(appearance) || characterPortraits[displayCharacter] || assetURL(CHARACTER_PROFILES[displayCharacter].portrait);
  $('#character-button').setAttribute('aria-label', `Speler: ${displayName}. Wissel van speler`);
  $('#character-button').title = `Speel als ${displayName} · klik om te wisselen`;
  $('#character-button').disabled = !!game;
  $('#character-maker-button').disabled = !!game || !!room;
  $('#create-room').hidden = !!room; $('#join-room').hidden = !!room; $('#show-room').hidden = !room;
  $('#create-room').disabled = !!game || roomBusy;
  $('#join-room').disabled = !!game || roomBusy;
  $('#pause-button').disabled = room?.role === 'guest' || room?.mode === 'get-him';
  $('#restart-button').disabled = $('#pause-button').disabled;
  for (const button of $$('[data-character]')) {
    button.disabled = !!game; button.setAttribute('aria-pressed', button.dataset.character === character && !selectedCustomCharacter);
  }
  for (const button of $$('[data-theme]')) {
    const active = button.dataset.theme === level.theme; button.classList.toggle('active', active); button.setAttribute('aria-pressed', active);
  }
  for (const [id, selector] of [[10, '#start-check'], [11, '#finish-check']]) {
    const exists = positions(level, id).length > 0; $(selector).classList.toggle('missing', !exists); $(`${selector} span`).textContent = exists ? '✓' : '!';
  }
  $('#undo').disabled = !undoStack.length || !!game;
  $('#redo').disabled = !redoStack.length || !!game;
  $('#level-name').disabled = !!game; $('#level-width').disabled = !!game; $('#level-height').disabled = !!game; $('#level-depth').disabled = !!game;
  for (const button of $$('[data-tool], [data-theme], [data-category]')) button.disabled = !!game;
  for (const button of $$('.palette-item, .palette-expand')) button.disabled = !!game;
  $('#grid-button').disabled = !!game;
  for (const control of $$('#new-level-form input, #new-level-form select, #new-level-form button')) control.disabled = !!game || !!room;
  $('#position-slider').max = Math.max(0, worldDisplayWidth - scroll.clientWidth);
  $('#position-slider').value = scroll.scrollLeft;
}
function makePalette() {
  const palette = $('#palette'); palette.replaceChildren();
  const variants = $('#palette-variants'); variants.replaceChildren(); variants.hidden = !expandedGroup;
  const seenGroups = new Set();
  ITEMS.filter(item => category === 'all' || item.category === category).forEach(item => {
    const group = PALETTE_GROUPS.find(g => g.items.includes(item.id));
    if (!group) { palette.append(paletteButton(item)); return; }
    if (seenGroups.has(group.id)) return;
    seenGroups.add(group.id);
    const wrapper = document.createElement('div'); wrapper.className = 'palette-group'; wrapper.setAttribute('role', 'group'); wrapper.setAttribute('aria-label', group.name);
    const main = paletteButton(ITEMS.find(i => i.id === groupSelections[group.id])); main.dataset.groupMain = group.id;
    updatePaletteButton(main, ITEMS.find(i => i.id === groupSelections[group.id]));
    const toggle = document.createElement('button'); toggle.className = 'palette-expand'; toggle.textContent = '▾'; toggle.disabled = !!game;
    toggle.dataset.expand = group.id; toggle.title = `${group.name}: kies een variant`; toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-expanded', expandedGroup === group.id); toggle.setAttribute('aria-controls', 'palette-variants');
    toggle.addEventListener('click', () => { expandedGroup = expandedGroup === group.id ? null : group.id; makePalette(); $(`[data-expand="${group.id}"]`).focus(); });
    wrapper.append(main, toggle); palette.append(wrapper);
  });
  if (expandedGroup) {
    const group = PALETTE_GROUPS.find(g => g.id === expandedGroup);
    variants.setAttribute('aria-label', group.name);
    const heading = document.createElement('span'); heading.className = 'variants-label'; heading.textContent = group.name; variants.append(heading);
    group.items.forEach(id => { const button = paletteButton(ITEMS.find(i => i.id === id)); button.dataset.variant = group.id; variants.append(button); });
    const hint = document.createElement('p'); hint.className = 'variants-hint';
    hint.textContent = { sea: 'Zeedieren, twee vriendelijke rijdieren en gevaren. R / ↓: opstappen. Op een rijdier: springen omhoog, S omlaag. Zeepaardje: F / X om te blazen.', haunted: 'Draai je naar het spookje om het stil te houden. Een skelet rent op je af zodra je dichtbij komt. Spring op zijn schedel om het te verslaan.', caves: 'Loop een grot in voor een aparte donkere wereld. Een verborgen grot lijkt op een rotsblok. Sleutels en sloten met dezelfde G-code horen bij elkaar.', mechanisms: 'Liaan: plaats het anker hoog; ← → slingert, springen laat los. Donut: veert en valt 3 seconden na de eerste landing. Blokken bewegen per 3 seconden. Band: klik twee assen; Escape annuleert. Gummen op de band verwijdert de hele band.', terrain: 'Kies grond, baksteen, rotsen, instortende stenen (↓), glijhellingen (↙ / ↘), platforms of lava.', questions: 'Kies wat er in het vraagblok zit. Tik het van onderen aan voor één beloning.', pipes: 'Koppelcodes staan boven de buizen. Houd de opening vrij. Beweeg erin of gebruik S / de buisknop.', stars: 'Gewoon: 10 seconden. Rainbow: 2:00 bescherming en blijvende rainbow schoenen.', enemies: 'Kies een vijand en plaats of sleep hem in je veld.', rewards: 'Muntjes, bloemen, de bubblegun, Jetpack, Achterstevoren, Rainbowfart, het kattenbelletje en de dino voor jullie avontuur.' }[group.id];
    variants.append(hint);
  }
}
function itemDescription(item) {
  const variations = level.theme !== 'haunted' && (item.id === 2 || item.id === 1 && level.theme === 'grass');
  return item.description + (variations ? ' Het spel kiest willekeurig een variant met passende aansluitranden.' : '');
}
function updatePaletteButton(button, item) {
  button.dataset.item = item.id; button.title = itemDescription(item);
  button.classList.toggle('active', selected === item.id); button.setAttribute('aria-pressed', selected === item.id);
  const image = button.querySelector('canvas'); image.getContext('2d').clearRect(0, 0, 40, 40);
  drawTile(image.getContext('2d'), item.id, 3, 3, 34, level.theme, { icon: true, character });
  const group = PALETTE_GROUPS.find(g => g.id === button.dataset.groupMain);
  button.querySelector('span').textContent = group && ['sea', 'terrain', 'questions', 'enemies', 'rewards', 'mechanisms', 'caves', 'haunted'].includes(group.id) ? group.name : item.name;
  button.setAttribute('aria-label', group && ['sea', 'terrain', 'questions', 'enemies', 'rewards', 'mechanisms', 'caves', 'haunted'].includes(group.id) ? `${group.name}: ${item.name}` : item.name);
}
function paletteButton(item) {
    const button = document.createElement('button'); button.className = `palette-item${selected === item.id ? ' active' : ''}`;
    button.dataset.item = item.id; button.title = itemDescription(item); button.setAttribute('aria-pressed', selected === item.id);
    const image = document.createElement('canvas'); image.width = 40; image.height = 40; image.setAttribute('aria-hidden', 'true');
    drawTile(image.getContext('2d'), item.id, 3, 3, 34, level.theme, { icon: true, character });
    const text = document.createElement('span'); text.textContent = item.name;
    button.append(image, text); button.disabled = !!game;
    button.addEventListener('click', () => {
      selectItem(Number(button.dataset.item));
      if (button.dataset.variant) { const groupId = button.dataset.variant; expandedGroup = null; makePalette(); $(`[data-group-main="${groupId}"]`).focus(); }
    });
    button.addEventListener('pointerdown', event => {
      if (game || event.button !== 0) return;
      const id = Number(button.dataset.item);
      selectItem(id); event.preventDefault(); button.setPointerCapture(event.pointerId);
      paletteDrag = { id, x: event.clientX, y: event.clientY, moved: false, ghost: null, pointerId: event.pointerId };
    });
    button.addEventListener('pointermove', event => {
      if (!paletteDrag || paletteDrag.pointerId !== event.pointerId) return;
      if (Math.hypot(event.clientX - paletteDrag.x, event.clientY - paletteDrag.y) > 6) paletteDrag.moved = true;
      if (!paletteDrag.moved) return;
      if (!paletteDrag.ghost) {
        const ghost = document.createElement('canvas'); ghost.width = 42; ghost.height = 42; ghost.className = 'drag-ghost'; ghost.setAttribute('aria-hidden', 'true');
        drawTile(ghost.getContext('2d'), paletteDrag.id, 0, 0, 42, level.theme, { icon: true }); document.body.append(ghost); paletteDrag.ghost = ghost;
      }
      paletteDrag.ghost.style.left = `${event.clientX - 21}px`; paletteDrag.ghost.style.top = `${event.clientY - 21}px`;
      const point = worldPoint(event); hover = point ? { ...point, id: selected } : null;
      if (point) {
        const box = scroll.getBoundingClientRect(); if (event.clientX > box.right - 35) scroll.scrollLeft += 12; if (event.clientX < box.left + 35) scroll.scrollLeft -= 12;
      }
    });
    button.addEventListener('pointerup', event => {
      if (!paletteDrag) return;
      const point = worldPoint(event);
      if (point && paletteDrag.moved) { if (paletteDrag.id === 48) placeBeltAxis(point); else { remember(); putTile(point.x, point.y, paletteDrag.id); changed(); } }
      endDrag();
    });
    button.addEventListener('pointercancel', endDrag);
    return button;
}
function endDrag() { paletteDrag?.ghost?.remove(); paletteDrag = null; hover = null; }
function selectCharacter(next) {
  if (game || !Object.hasOwn(CHARACTER_NAMES, next)) return;
  selectedCustomCharacter = null; character = next; makePalette(); updateUI(); persist(); toast(`Je speelt nu als ${CHARACTER_NAMES[character]}!`);
}
const characterOptions = $('.character-options');
characterOptions.replaceChildren();
for (const profile of Object.values(CHARACTER_PROFILES)) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'character-option'; button.dataset.character = profile.id;
  button.setAttribute('aria-pressed', String(profile.id === character));
  const image = document.createElement('img'); image.dataset.asset = profile.portrait; image.src = assetURL(profile.portrait); image.alt = ''; image.width = 48; image.height = 48;
  const label = document.createElement('span'); label.textContent = profile.name;
  button.append(image, label); button.addEventListener('click', () => selectCharacter(profile.id));
  characterOptions.append(button);
}
$('#character-button').addEventListener('click', () => selectCharacter(nextCharacter(character)));
const classicCharacterOptions = $('.saved-characters .menu-actions');
classicCharacterOptions.replaceChildren();
for (const profile of Object.values(CHARACTER_PROFILES)) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'button';
  button.dataset.classicCharacter = profile.id; button.textContent = `Speel als ${profile.name}`;
  classicCharacterOptions.append(button);
}
const characterMaker = setupCharacterMaker({
  getState: () => ({ characters: customCharacters, selected: selectedCustomCharacter }),
  save(id, appearance) {
    if (!appearance) return false;
    if (!id && customCharacters.length >= 24) { toast('Er zijn al 24 helden. Kies een bestaande held om aan te passen.'); return false; }
    const previous = customCharacters, previousSelection = selectedCustomCharacter;
    const nextId = id || globalThis.crypto?.randomUUID?.() || `hero-${Date.now()}`;
    customCharacters = id ? customCharacters.map(entry => entry.id === id ? { id, appearance } : entry) : [...customCharacters, { id: nextId, appearance }];
    selectedCustomCharacter = nextId;
    if (!persist()) { customCharacters = previous; selectedCustomCharacter = previousSelection; return false; }
    makePalette(); updateUI(); toast(`Je speelt nu als ${appearance.name}!`); return true;
  },
  useClassic: selectCharacter,
  close: () => canvas.focus({ preventScroll: true })
});
$('#character-maker-button').addEventListener('click', async () => {
  if (game || room) return;
  try { await characterMaker.open(); closeMenu(); }
  catch (error) { toast(error.message); }
});

let pendingCharacterLaunch = null;
function chooseStartingCharacter(launch, { require3D = false, selectionId = selectedCustomCharacter || character, onSelect = null } = {}) {
  if (room || roomBusy) return;
  closeMenu();
  const list = $('#starting-character-list');
  list.replaceChildren();
  const choices = [
    ...Object.entries(CHARACTER_NAMES).filter(([id])=>!require3D||canEnter3D({character:id})).map(([id, name]) => ({ id, name })),
    ...(require3D ? [] : customCharacters.map(entry => ({ id: entry.id, name: entry.appearance.name, appearance: entry.appearance })))
  ];
  $('#starting-character-title').textContent = require3D ? 'Kies een personage met 3D-model' : onSelect ? 'Kies het karakter van speler 2' : 'Kies je karakter';
  if(!choices.length){toast('Er zijn nog geen personages met een 3D-model beschikbaar.');return;}
  for (const choice of choices) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'character-option';
    const selected = selectionId === choice.id;
    button.setAttribute('aria-pressed', String(selected));
    const image = document.createElement('img'); image.width = 104; image.height = 104; image.alt = '';
    if (choice.appearance) {
      image.src = characterPortrait(choice.appearance);
    } else {
      const portrait = CHARACTER_PROFILES[choice.id].portrait;
      const fallback = characterPortraits[choice.id] || assetURL(portrait);
      const illustration = START_PORTRAITS[choice.id];
      image.dataset.asset = portrait;
      if (illustration) image.addEventListener('error', () => { image.src = fallback; }, { once: true });
      image.src = illustration ? assetURL(illustration) : fallback;
    }
    const name = document.createElement('span'); name.textContent = choice.name;
    button.append(image, name);
    button.addEventListener('click', () => {
      if (onSelect) onSelect(choice);
      else if (choice.appearance) { selectedCustomCharacter = choice.id; makePalette(); updateUI(); persist(); }
      else selectCharacter(choice.id);
      const next = pendingCharacterLaunch; pendingCharacterLaunch = null;
      $('#starting-character-dialog').close(); next?.();
    });
    list.append(button);
  }
  pendingCharacterLaunch = launch;
  $('#starting-character-dialog').showModal();
  (list.querySelector('[aria-pressed="true"]') || list.firstElementChild)?.focus();
}
$('#starting-character-dialog').addEventListener('close', () => { pendingCharacterLaunch = null; });
$('#starting-character-dialog').addEventListener('keydown', event => {
  const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!direction) return;
  const buttons = [...$('#starting-character-list').children];
  const index = buttons.indexOf(document.activeElement);
  if (index < 0) return;
  event.preventDefault(); buttons[(index + direction + buttons.length) % buttons.length].focus();
});

function selectItem(id) {
  if (id !== selected) beltStart = null;
  selected = id; setTool('paint');
  const group = PALETTE_GROUPS.find(g => g.items.includes(id));
  if (group) {
    groupSelections[group.id] = id;
    const main = $(`[data-group-main="${group.id}"]`); if (main) updatePaletteButton(main, ITEMS.find(i => i.id === id));
  }
  for (const button of $$('.palette-item')) { const active = Number(button.dataset.item) === id; button.classList.toggle('active', active); button.setAttribute('aria-pressed', active); }
  $('#item-description').textContent = itemDescription(ITEMS.find(item => item.id === id));
}
function setTool(next) {
  if (next !== tool) beltStart = null;
  tool = next;
  for (const button of $$('[data-tool]')) { const active = button.dataset.tool === tool; button.classList.toggle('active', active); button.setAttribute('aria-pressed', active); }
  canvas.style.cursor = tool === 'erase' ? 'cell' : 'crosshair';
}
function worldPoint(event) {
  const box = canvas.getBoundingClientRect(), viewport = scroll.getBoundingClientRect();
  if (event.clientX < viewport.left || event.clientX >= viewport.right || event.clientY < viewport.top || event.clientY >= viewport.bottom - 5) return null;
  const { x, y } = viewportWorldPoint(event.clientX, event.clientY, box, scroll.scrollLeft, scroll.scrollTop, worldDisplayWidth / level.width);
  return x >= 0 && x < level.width && y >= 0 && y < level.tiles.length ? { x, y } : null;
}
function placeBeltAxis(point) {
  if (!beltStart) { beltStart = point; toast('Eerste as staat klaar. Klik het tweede vakje voor de lopende band.'); return; }
  try {
    const next = validateBelts([...(level.belts || []), { a: beltStart, b: point }], level.width, level.tiles.length);
    remember(); level.belts = next; beltStart = null; changed(); toast('Lopende band geplaatst! Druk op Spelen om mee te liften.');
  } catch (error) { toast(error.message); }
}
const enemyEditor = setupEnemyEditor({
  onSave(target, design) {
    if (game || level.tiles[target.y]?.[target.x] !== target.tileId) throw new Error('Dit onderdeel staat niet meer op deze plek.');
    const next = clone(level); saveEnemyDesign(next, target.x, target.y, design);
    remember(); level = next; changed(); toast('Je eigen onderdeel is bewaard!');
  },
  onError: message => toast(message)
});
function editEnemy(point) {
  const tileId = level.tiles[point.y]?.[point.x];
  if (!canEditDesign(tileId)) { toast('Klik op een vijand, ster, bloem of kettingobject in je veld.'); return; }
  hover = null; beltStart = null;
  enemyEditor.open({ ...point, tileId, theme: level.theme, name: ITEMS.find(item => item.id === tileId).name, design: level.enemyDesigns?.find(e => e.x === point.x && e.y === point.y)?.design });
}
function putTile(x, y, id) {
  if (id === 48) return;
  if (id === 0 && level.belts) level.belts = level.belts.filter(b => !beltNearCell(b, x, y));
  const footprint=structureFootprint(id);
  if(structureIs(id,'moving-wall')){
    if(x+footprint.width>level.width||y+footprint.height>level.tiles.length){toast(`Het blok heeft ${footprint.width} bij ${footprint.height} vrije vakjes binnen het veld nodig.`);return;}
    for(let yy=y;yy<y+footprint.height;yy++)for(let xx=x;xx<x+footprint.width;xx++)if(structureIs(level.tiles[yy][xx],'start')||structureIs(level.tiles[yy][xx],'finish')){toast('Houd de startplek en de finish vrij.');return;}
  }
  for(const tile of structureTiles('moving-wall'))for(const anchor of positions(level,tile)){
    const other=structureFootprint(tile);
    if(x<anchor.x+other.width&&x+footprint.width>anchor.x&&y<anchor.y+other.height&&y+footprint.height>anchor.y)level.tiles[anchor.y][anchor.x]=0;
  }
  if(structureIs(id,'moving-wall'))for(let yy=y;yy<y+footprint.height;yy++)for(let xx=x;xx<x+footprint.width;xx++)level.tiles[yy][xx]=0;

  if (level.tiles[y][x] === id) { pruneEnemyDesigns(level); return; }
  if(structureIs(id,'start')||structureIs(id,'finish'))for(const point of structureTiles(structureProfile(id).kind).flatMap(tile=>positions(level,tile))) level.tiles[point.y][point.x] = 0;
  level.tiles[y][x] = id;
  pruneEnemyDesigns(level);
}
canvas.addEventListener('pointerdown', event => {
  if (game || (event.button !== 0 && event.button !== 2)) return;
  const point = worldPoint(event); if (!point) return;
  event.preventDefault(); canvas.focus({ preventScroll: true });
  if (event.button === 0 && (tool === 'enemy' || tool === 'paint' && selected !== 48 && canEditDesign(level.tiles[point.y][point.x]))) { editEnemy(point); return; }
  canvas.setPointerCapture(event.pointerId);
  if (event.button === 0 && tool === 'paint' && selected === 48) { placeBeltAxis(point); hover = { ...point, id: 48 }; return; }
  beltStart = null;
  remember(); stroke = { id: event.button === 2 || tool === 'erase' ? 0 : selected, last: point, pointerId: event.pointerId };
  putTile(point.x, point.y, stroke.id); hover = { ...point, id: stroke.id }; updateUI();
});
canvas.addEventListener('pointermove', event => {
  if (game) return;
  const point = worldPoint(event); hover = point && tool !== 'enemy' && !canEditDesign(level.tiles[point.y][point.x]) ? { ...point, id: tool === 'erase' ? 0 : selected } : null;
  if (!stroke || !point || stroke.pointerId !== event.pointerId) return;
  const dx = point.x - stroke.last.x, dy = point.y - stroke.last.y, steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i++) putTile(Math.round(stroke.last.x + dx * (steps ? i / steps : 0)), Math.round(stroke.last.y + dy * (steps ? i / steps : 0)), stroke.id);
  stroke.last = point;
});
function endStroke() { if (stroke) { stroke = null; changed(); } }
canvas.addEventListener('pointerup', endStroke); canvas.addEventListener('pointercancel', endStroke);
canvas.addEventListener('lostpointercapture', endStroke);
canvas.addEventListener('pointerleave', () => { hover = null; }); canvas.addEventListener('contextmenu', event => event.preventDefault());
scroll.addEventListener('wheel', event => {
  if (game || event.ctrlKey || (level.tiles.length > ROWS && !event.shiftKey) || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (worldDisplayWidth <= scroll.clientWidth) return;
  event.preventDefault(); scroll.scrollLeft += event.deltaY;
}, { passive: false });
const slider = document.createElement('input'); slider.type = 'range'; slider.id = 'position-slider'; slider.min = 0; slider.value = 0; slider.setAttribute('aria-label', 'Scroll naar een andere plek in je level');
$('.canvas-footer').insertBefore(slider, $('.canvas-footer').lastElementChild);
slider.addEventListener('input', () => { scroll.scrollLeft = Number(slider.value); });
scroll.addEventListener('scroll', () => { slider.value = scroll.scrollLeft; verticalSlider.value = scroll.scrollTop; });
const verticalSlider = $('#vertical-position-slider');
verticalSlider.addEventListener('input', () => { scroll.scrollTop = Number(verticalSlider.value); });
new ResizeObserver(updateUI).observe(scroll);
document.addEventListener('fullscreenchange', updateUI);
for (const button of $$('[data-tool]')) button.addEventListener('click', () => { if (!game) setTool(button.dataset.tool); });
for (const button of $$('[data-category]')) button.addEventListener('click', () => {
  category = button.dataset.category; for (const tab of $$('[data-category]')) tab.classList.toggle('active', tab === button); makePalette();
});
for (const button of $$('[data-theme]')) button.addEventListener('click', () => {
  if (game || button.dataset.theme === level.theme) return;
  remember(); level.theme = button.dataset.theme; makePalette(); changed();
});
$('#level-name').addEventListener('change', () => { remember(); level.name = $('#level-name').value.trim() || 'Mijn avontuur'; changed(); });
$('#level-name').addEventListener('input', () => { $('#save-status').textContent = 'Naam wijzigen…'; });
function undo(redo = false) {
  beltStart = null;
  if (game) return;
  const source = redo ? redoStack : undoStack, target = redo ? undoStack : redoStack;
  if (!source.length) return; target.push(clone(level)); level = source.pop(); hover = null; changed(); makePalette();
}
$('#undo').addEventListener('click', () => undo()); $('#redo').addEventListener('click', () => undo(true));
$('#grid-button').addEventListener('click', () => { grid = !grid; $('#grid-button').setAttribute('aria-pressed', grid); $('#grid-button').innerHTML = `<span aria-hidden="true">▦</span> Raster ${grid ? 'aan' : 'uit'}`; });
$('#sound-button').addEventListener('click', () => {
  audio.setEnabled(!audio.enabled);
  $('#sound-button').setAttribute('aria-pressed', audio.enabled);
  $('#sound-button').innerHTML = `<span aria-hidden="true">♫</span> Geluid ${audio.enabled ? 'aan' : 'uit'}`;
  audio.play('menu');
});
$('#fullscreen-button').addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { toast('Volledig scherm is niet beschikbaar in deze browser.'); }
});
function toggleInterface() {
  const hidden = document.body.classList.toggle('interface-hidden');
  $('#interface-button').setAttribute('aria-pressed', hidden);
  $('#interface-button').setAttribute('aria-label', hidden ? 'Werkbalk tonen' : 'Werkbalk verbergen');
  $('#interface-button').title = `${hidden ? 'Werkbalk tonen' : 'Werkbalk verbergen'} (H)`;
  $('#interface-button').textContent = hidden ? '⌄' : '⌃';
}
$('#interface-button').addEventListener('click', toggleInterface);
$('#menu-button').addEventListener('click', () => { pauseForDialog(); $('#settings-dialog').showModal(); });
$('#game-zoom').value = String(gameZoom);
$('#game-zoom').addEventListener('change', event => {
  gameZoom = regularGameZoom(Number(event.target.value));
  event.target.value = String(gameZoom);
  persist();
  updateUI();
  if (game && campaignIndex !== null && campaignKind === 'regular') {
    const scale = worldDisplayWidth / (activeLevel().width * TILE);
    cameraPosition = followCamera(scroll.scrollLeft, game.player, scale, scroll.clientWidth, worldDisplayWidth, 0, true);
    scroll.scrollLeft = cameraPosition;
    scroll.scrollTop = Math.max(0, Math.min(worldDisplayHeight - scroll.clientHeight, (game.player.y + game.player.h / 2) * scale - scroll.clientHeight * .6));
  }
});
function closeMenu() { $('#settings-dialog').close(); }
function confirmAction(title, copy, action, label = 'Doorgaan') {
  closeMenu();
  pauseForDialog(); $('#confirm-title').textContent = title; $('#confirm-copy').textContent = copy; $('#confirm-action').textContent = label; pendingConfirmation = action; $('#confirm-dialog').showModal();
}
$('#confirm-action').addEventListener('click', () => { $('#confirm-dialog').close(); const action = pendingConfirmation; pendingConfirmation = null; action?.(); });
$('#level-width').addEventListener('change', () => {
  const width = Number($('#level-width').value);
  const resize = () => {
    const previous = clone(level); remember(); beltStart = null; level = resizeLevel(level, width);
    for (const id of [10, 11]) if (positions(previous, id).length && !positions(level, id).length) {
      const x = id === 10 ? 2 : width - 4;
      const floor = level.tiles.length - 3;
      for (let y = floor - 2; y <= floor; y++) level.tiles[y][x] = 0;
      level.tiles[floor][x] = id;
    }
    changed(); scroll.scrollLeft = Math.min(scroll.scrollLeft, worldDisplayWidth);
  };
  if (width < level.width) { $('#level-width').value = level.width; confirmAction('Een kleiner avontuur?', 'De blokjes rechts buiten de nieuwe breedte verdwijnen. Een startplek of finish die daar staat, verplaatsen we. Je kunt dit ongedaan maken.', resize, 'Maak kleiner'); }
  else resize();
});
$('#level-height').addEventListener('change', () => {
  const height = Number($('#level-height').value) + (level.undergroundDepth || 0);
  const resize = () => {
    const previous = clone(level); remember(); beltStart = null; level = resizeLevel(level, level.width, height);
    for (const id of [10, 11]) if (positions(previous, id).length && !positions(level, id).length) {
      const x = id === 10 ? 2 : level.width - 4, y = height - 3;
      for (let row = y - 2; row <= y; row++) level.tiles[row][x] = 0;
      level.tiles[y][x] = id;
    }
    changed(); scroll.scrollTop = (height - (level.undergroundDepth || 0) - ROWS) * worldDisplayHeight / height; hover = null;
  };
  if (height < level.tiles.length) {
    $('#level-height').value = level.tiles.length - (level.undergroundDepth || 0);
    confirmAction('Een lager veld?', 'De bovenste rijen buiten de nieuwe hoogte verdwijnen. Een startplek of finish die daar staat, verplaatsen we naar beneden. Je kunt dit ongedaan maken.', resize, 'Maak lager');
  } else resize();
});
$('#level-depth').addEventListener('change', () => {
  const depth = Number($('#level-depth').value), oldDepth = level.undergroundDepth || 0;
  const resize = () => {
    const previous = clone(level); remember(); beltStart = null; level = resizeUnderground(level, depth);
    for (const id of [10,11]) if (positions(previous,id).length && !positions(level,id).length) {
      const x = id === 10 ? 2 : level.width - 4, y = level.tiles.length - 3;
      for (let row=y-2;row<=y;row++) level.tiles[row][x] = 0;
      level.tiles[y][x] = id;
    }
    changed(); hover = null;
    scroll.scrollTop = Math.max(0, (level.tiles.length - depth - ROWS) * worldDisplayHeight / level.tiles.length);
    toast(depth ? 'De holte is klaar. Gum een doorgang door de grond en scroll naar beneden.' : 'De onderwereld is weggehaald.');
  };
  if (depth < oldDepth) {
    $('#level-depth').value = oldDepth;
    confirmAction('De onderwereld minder diep maken?', 'De onderste rijen verdwijnen. Een startplek of finish daar verplaatsen we. Je kunt dit ongedaan maken.', resize, 'Pas diepte aan');
  } else resize();
});
$('#random-level-button').addEventListener('click', () => {
  if (game || room) return;
  let next;
  try { next = resizeUnderground(randomLevel(Number($('#new-level-width').value), Number($('#new-level-height').value), $('#new-level-theme').value), Number($('#new-level-underground').value)); }
  catch (error) { toast(error.message); return; }
  replaceLevel(next);
  makePalette(); toast('Je willekeurige veld is klaar! Je vorige veld staat bij Ongedaan maken.');
});
$('#new-level-form').addEventListener('submit', event => {
  event.preventDefault();
  if (game || room) return;
  let next;
  try { next = resizeUnderground(blankLevel(Number($('#new-level-width').value), Number($('#new-level-height').value)), Number($('#new-level-underground').value)); }
  catch (error) { toast(error.message); return; }
  next.name = $('#new-level-name').value.trim() || 'Mijn nieuwe avontuur';
  next.theme = $('#new-level-theme').value;
  confirmAction('Een nieuw avontuur?', `Je maakt ‘${next.name}’ in ${THEMES[next.theme]} van ${next.width} × ${next.tiles.length} blokjes. Je huidige veld blijft in Mijn velden staan.`, () => {
    replaceLevel(seedTerrainLevel(next)); makePalette(); toast('Je nieuwe veld is klaar. Veel bouwplezier!');
  }, 'Maak nieuw veld');
});
$('#general-help-button').addEventListener('click', () => $('#help-button').click());
for (const button of $$('[data-example]')) button.addEventListener('click', () => confirmAction('Dit voorbeeld verbouwen?', 'Het voorbeeld wordt je nieuwe bouwveld. Je vorige veld kun je terughalen met Ongedaan maken.', () => { replaceLevel(seedTerrainLevel(exampleLevel(button.dataset.example))); makePalette(); toast('Veel bouwplezier! Maak dit voorbeeld helemaal van jullie.'); }, 'Open voorbeeld'));
$('#save-button').addEventListener('click', () => {
  if (!worldEditing) standaloneDraft = true;
  if (!saveCurrentField() || !persist()) return;
  closeMenu();
  updateUI(); toast(`‘${level.name}’ is bijgewerkt in ${worldEditing ? 'Mijn werelden' : 'Mijn velden'}.`);
});
function showLibrary() {
  closeMenu();
  library = normalizeLibrary(library);
  pauseForDialog(); const list = $('#library-list'); list.replaceChildren();
  persist();
  const worldFields = worlds.flatMap(world => world.nodes.filter(node => node.level).map(node => ({ id: `${world.id}:${node.id}`, level: node.level, world, node, saved: world.updated || Date.now() })));
  if (!library.length && !worldFields.length) { const empty = document.createElement('p'); empty.className = 'dialog-note'; empty.textContent = 'Nog geen eigen velden. Open de levelbouwer en begin met bouwen. Je veld wordt automatisch bewaard.'; list.append(empty); }
  for (const entry of [...library, ...worldFields]) {
    const row = document.createElement('div'); row.className = 'library-row';
    const info = document.createElement('div'), name = document.createElement('strong'), detail = document.createElement('small');
    name.textContent = entry.level.name;
    detail.textContent = `${entry.world ? entry.world.name + ' · ' : ''}${entry.level.kind === 'platformer3d' ? '3D' : THEMES[entry.level.theme]} · ${savedLevelDetail(entry)}`;
    info.append(name, detail);
    const actions = document.createElement('div'); actions.className = 'library-actions';
    const load = document.createElement('button'); load.className = 'button'; load.textContent = 'Bewerken'; load.setAttribute('aria-label', `Bewerk ${entry.level.name}`);
    load.addEventListener('click', () => { $('#library-dialog').close(); if (entry.world) { openWorldMap('edit', entry.node.id, entry.world.id); } else { replaceLevel(entry.level, { id: entry.id }); makePalette(); } });
    const play = document.createElement('button'); play.className = 'button primary'; play.textContent = 'Spelen'; play.setAttribute('aria-label', `Speel ${entry.level.name}`);
    play.addEventListener('click', () => { $('#library-dialog').close(); chooseStartingCharacter(() => { if (entry.world) playWorldField(entry.world, entry.node); else { replaceLevel(entry.level, { id: entry.id }); makePalette(); startGame(); } }, { require3D: requires3D(entry.world) }); });
    const remove = document.createElement('button'); remove.className = 'icon-button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Verwijder ${entry.level.name}`);
    remove.addEventListener('click', () => {
      $('#library-dialog').close(); confirmAction('Dit veld verwijderen?', `‘${entry.level.name}’ verdwijnt uit Mijn velden. Een gedownload bestand blijft bestaan.`, () => { const previous = library; library = library.filter(item => item.id !== entry.id); if (!persist()) library = previous; else if (currentLevelId === entry.id) { currentLevelId = null; standaloneDraft = false; persist(); } updateUI(); showLibrary(); }, 'Verwijder');
    });
    actions.append(play, load); if (!entry.world) actions.append(remove);
    if (entry.level.kind !== 'platformer3d') { const image = document.createElement('canvas'); image.width = 320; image.height = 140; image.className = 'library-preview'; image.setAttribute('aria-hidden', 'true'); preview(image, entry.level, { focusStart: true }); row.append(image); }
    row.append(info, actions); list.append(row);
  }
  $('#library-dialog').showModal();
}
$('#library-button').addEventListener('click', showLibrary);
function showWorldLibrary() {
  closeMenu(); pauseForDialog(); persist();
  const list = $('#world-library-list'); list.replaceChildren();
  if (!worlds.length) { const empty = document.createElement('p'); empty.className = 'dialog-note'; empty.textContent = 'Nog geen eigen werelden. Kies Bouw een wereld op het startscherm.'; list.append(empty); }
  for (const world of worlds) {
    const row = document.createElement('div'); row.className = 'library-row';
    const info = document.createElement('div'), name = document.createElement('strong'), detail = document.createElement('small');
    name.textContent = world.name; detail.textContent = `${world.nodes.filter(n => n.level).length} ingerichte velden · ${world.links.length} verbindingen`;
    info.append(name, detail);
    const actions = document.createElement('div'); actions.className = 'library-actions';
    for (const [mode, label] of [['play', 'Spelen'], ['edit', 'Bewerken']]) {
      const button = document.createElement('button'); button.className = `button${mode === 'play' ? ' primary' : ''}`; button.textContent = label; button.setAttribute('aria-label', `${label} ${world.name}`);
      button.disabled = mode === 'play' && !world.nodes.some(n => n.level);
      button.addEventListener('click', () => { $('#world-library-dialog').close(); const open = () => openWorldMap(mode, null, world.id); if (mode === 'play') chooseStartingCharacter(open, { require3D: requires3D(world) }); else open(); }); actions.append(button);
    }
    row.append(info, actions); list.append(row);
  }
  $('#world-library-dialog').showModal();
}
$('#world-library-button').addEventListener('click', showWorldLibrary);
for (const button of $$('[data-collection-retry]')) button.addEventListener('click', async () => {
  if (!collectionSync?.ready) { collectionStarted = false; await startCollectionSync(); }
  else await collectionSync.save(collectionData());
});
window.addEventListener('online', () => { if (collectionSync?.ready) void collectionSync.save(collectionData()); else { collectionStarted = false; void startCollectionSync(); } });
window.addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
$('#help-button').addEventListener('click', () => { closeMenu(); pauseForDialog(); $('#help-dialog').showModal(); });
for (const button of $$('[data-close]')) button.addEventListener('click', () => button.closest('dialog').close());
for (const dialog of $$('dialog')) dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
$('#export-button').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(level, null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = `${level.name.replace(/[^a-zA-Z0-9à-ÿ -]/g, '').trim() || 'mijn-level'}.bravios.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Je level wordt gedownload. Je kunt het op een ander apparaat openen.');
});
$('#import-button').addEventListener('click', () => $('#import-file').click());
$('#import-file').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    if (file.size > 150000) throw new Error('Dit bestand is te groot voor een level.');
    const imported = validateLevel(JSON.parse(await file.text()));
    confirmAction('Levelbestand openen?', `Open ‘${imported.name}’ als nieuw bouwveld. Je huidige veld kun je terughalen met Ongedaan maken.`, () => { replaceLevel(imported); makePalette(); toast('Levelbestand geopend!'); }, 'Open level');
  } catch (error) { toast(error instanceof SyntaxError ? 'Dit bestand bevat geen geldig level. Kies een .bravios.json-bestand.' : error.message); }
  event.target.value = '';
});
function playGameCues(events) {
  for (const event of events) {
    if (adventureIndex !== null && adventure.lives === 0 && ['dead', 'pinballdead'].includes(event)) continue;
    audio.play(event);
    if (room?.role === 'host') {
      roomAudioCues.push({ at: performance.now(), entry: [++roomAudioSequence, event] });
      if (roomAudioCues.length > 24) roomAudioCues.shift();
    }
  }
}
function playRoomCues(snapshot) {
  if (!Array.isArray(snapshot.audioCues)) return;
  for (const entry of snapshot.audioCues.slice(-24)) {
    if (!Array.isArray(entry) || !Number.isSafeInteger(entry[0]) || entry[0] <= heardRoomAudio) continue;
    heardRoomAudio = entry[0];
    audio.play(entry[1]);
  }
}
function updateWorldAudio() {
  const playing = game?.state === 'playing';
  const keepTrack = playing || game?.state === 'paused';
  audio.setMusic(keepTrack ? worldMusic(game) : null, playing && !document.hidden);
  if (!playing || document.hidden || game.getHim?.countdown > 0) return;
  const underwater = isWaterTheme(game.theme);
  if (underwater && !audioUnderwater) audio.play('dive');
  audioUnderwater = underwater;
}
function resetInput() {
  controllerInput = raviSecondPad = emptyGamepadControls();
  keys.clear(); touchKeys.clear(); pendingActions.clear(); raviSecondActions.clear();
  input = emptyGamepadControls();
}
function queueAction(action) {
  if (action === 'left' || action === 'right') pendingActions.delete(action === 'left' ? 'right' : 'left');
  pendingActions.add(action);
  if (room?.role === 'guest' && action in tapCounts) tapCounts[action]++;
}
function updateInput() {
  const touches = [...touchKeys.values()];
  const split = game?.ravi && game.players;
  const pressed = (arrow, letter) => keys.has(arrow) || !split && keys.has(letter);
  input = {
    left: pressed('ArrowLeft', 'KeyA') || touches.includes('left'),
    right: pressed('ArrowRight', 'KeyD') || touches.includes('right'),
    jump: pressed('ArrowUp', 'KeyW') || keys.has('Space') || touches.includes('jump'),
    run: pressed('ShiftRight', 'ShiftLeft') || touches.includes('run'),
    fire: keys.has('KeyF') || keys.has('KeyX') || touches.includes('fire'),
    mount: keys.has('KeyR') || keys.has('ArrowDown') || touches.includes('mount'),
    pipe: pressed('ArrowDown', 'KeyS') || touches.includes('pipe'),
    crouch: touches.includes('crouch')
  };
  for (const action of Object.keys(controllerInput)) input[action] ||= controllerInput[action];
  input.special ||= keys.has('KeyE') || keys.has('KeyC') || touches.includes('special');
}
function takeRaviSecondInput() {
  const controls = { ...raviSecondPad };
  for (const [code, action] of Object.entries(raviSecondKeys)) if (keys.has(code)) controls[action] = true;
  for (const key of touchKeys.values()) if (key.startsWith('p2-')) controls[key.slice(3)] = true;
  for (const action of raviSecondActions) controls[action] = true;
  raviSecondActions.clear();
  return controls;
}
function raviScoreSummary() {
  return (game.players || [game.player]).map(p => {
    const status = p.raviStatus === 'out' ? ' · af' : p.raviStatus === 'finished' ? ' · klaar' : '';
    return `${p.appearance?.name || CHARACTER_NAMES[p.character]}: ${p.raviPoints} ${raviScoreUnit(game.ravi.id)}${status}`;
  }).join('   |   ');
}
function updatePowers() {
  const p = game?.player;
  const powers = [];
  const specialButton = $('#touch-special');
  const hasDash = p?.character === 'vesper';
  const hasSpecial = !!CHARACTER_PROFILES[p?.character || character]?.callbacks?.onSpecial;
  const dashCoolingDown = hasDash && p.riftCooldown > 0;
  setHUDHidden(specialButton, !hasDash && !hasSpecial);
  if (specialButton.disabled !== dashCoolingDown) specialButton.disabled = dashCoolingDown;
  if (hasDash) {
    const remaining = dashCoolingDown ? `${p.riftCooldown.toFixed(1)} s` : '';
    setHUDText(specialButton, remaining || 'Streep ✦');
    powers.push(remaining ? `☄ Kometenstreep · C · ${remaining}` : '☄ Kometenstreep klaar · C');
  } else {
    setHUDText(specialButton, p?.callbackState?.specialCooldown > 0 ? `Kracht ${Math.ceil(p.callbackState.specialCooldown)}s` : 'Kracht E');
  }
  setHUDAttribute(specialButton, 'aria-label', hasDash ? 'Gebruik Kometenstreep' : 'Gebruik je karakterkracht');
  if (p?.helperGift) powers.push(`Cadeautje van je paddenstoelenvriend: ${ITEMS.find(item => item.id === p.helperGift.id)?.name || 'beloning'}!`);
  if (p?.star > 0) powers.push(`★ Onoverwinnelijk: ${Math.ceil(p.star)} s`);
  if (p?.rainbow > 0) { const seconds = Math.ceil(p.rainbow); powers.push(`🌈 Rainbow: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`); }
  if (p?.rainbowFart > 0) powers.push(`🌈 Rainbowfart: ${Math.ceil(p.rainbowFart)} s · je spoor verslaat vijanden`);
  if (p?.rainbowShoes) powers.push('🌈 Rainbow schoenen');
  if (p?.cat) powers.push(p.instinct > 0 ? '🐱 Jachtinstinct neemt even over!' : '🐱 Kat · hoge sprong & redding uit gaten');
  if (game?.reversed) powers.push(game.reverseReturnPipe ? 'Achterstevoren · terug naar de startvlag via de nieuwe buis · ↓ / S' : 'Achterstevoren · de finish staat nu bij de oude start!');
  if (p?.bubblegun) powers.push('Bubblegun · F / X · vang tegenstanders in luchtbellen');
  if (p?.fire) powers.push('✿ Vuurballen · F / X');
  if (p?.ice) powers.push('❄ IJsballen · F / X');
  if (p?.rocketStage) powers.push(p.rocketStage === 'fuse' ? `Jetpack · ${rocketCountdown(p)} · klaar voor de lancering!` : 'Jetpack · lancering naar boven!');
  if (p?.parachute) powers.push('Parachute · rustig dalen · stuur met ← →');
  if (p?.shellHelmet) powers.push('Schildpadhelm · beschermt tegen één vijandaanraking');
  if (p?.mounted) powers.push('Dino · R / ↓ afstappen');
  if (p?.mounted?.kind === 'dolphin' || p?.mounted?.kind === 'seahorse') powers.push('R / ↓: afstappen · springen: omhoog · S: omlaag' + (p.mounted.kind==='seahorse' ? ' · F / X: wegblazen' : ''));
  if (isWaterTheme(game?.theme)) powers.push('≈ Houd springen vast om omhoog te zwemmen');
  const status = powers.join(' · ');
  if ($('#power-status').textContent !== status) setHUDText($('#power-status'), status);
  setHUDHidden($('#power-status'), !status);
  setHUDHidden($('#touch-fire'), !p?.fire && !p?.ice && !p?.bubblegun && p?.mounted?.kind !== 'seahorse');
  setHUDText($('#touch-fire'), p?.bubblegun ? 'Bellen ○' : p?.ice ? 'IJs ❄' : 'Vuur ●');
  setHUDAttribute($('#touch-fire'), 'aria-label', p?.bubblegun ? 'Schiet een luchtbel' : p?.ice ? 'Gooi een ijsbal' : 'Gooi een vuurbal');
  const shell = game && nearbyShell(game);
  setHUDHidden($('#touch-mount'), !shell && !game?.dinos.some(d => d.alive));
  setHUDText($('#touch-mount'), shell ? 'Helm ↓' : p?.mounted ? 'Afstap ↓' : 'Dino ↓');
  setHUDAttribute($('#touch-mount'), 'aria-label', shell ? 'Zet het schild op als helm' : 'Stap op of van de dino');
  const nearby = p && !p.respawn && !p.mounted && game.dinos.some(d => d.alive && !game.players?.some(other => other.mounted === d) && d.grounded && Math.abs(d.x - p.x) < 46 && Math.abs(d.y + d.h - p.y - p.h) < 38);
  const pipe = game && pipeUnderPlayer(game);
  setHUDHidden($('#touch-duck'), !game?.rules?.crouch);
  setHUDHidden($('#touch-pipe'), !game?.tiles.some(row => row.some(id => ['in', 'both'].includes(PIPE_TYPES[id]?.mode))));
  const lockedCave = game && positions({ tiles: game.tiles }, 63).some(d => Math.abs(p.x + p.w / 2 - (d.x + .5) * TILE) < 40 && Math.abs(p.y + p.h - (d.y + 1) * TILE) < 40);
  setHUDHidden($('#context-hint'), !p?.vineId && !nearby && !pipe && !shell && !lockedCave);
  setHUDText($('#context-hint'), p?.vineId ? '← → · Slinger! Springen · Loslaten' : lockedCave ? 'Grot op slot · Zoek de sleutel' : pipe ? pipe.to ? `${{ up: '↓', down: '↑', left: '→', right: '←' }[PIPE_TYPES[pipe.from.id].opening]} / S · Ga de buis in` : 'Deze buis heeft nog geen uitgang' : shell ? 'R / ↓ · Zet het schild op als helm' : 'R / ↓ · Stap op de dino');
  setHUDHidden($('#network-status'), !room);
  setHUDHidden($('#field-status'), !game?.ravi && wonderlandIndex === null && adventureIndex === null && campaignIndex === null && !game?.challenge && game?.caveState?.active == null);
  setHUDText($('#field-status'), game?.ravi ? activeLevel().name : wonderlandIndex !== null ? `Wonderland · ${WONDERLAND_FIELDS[wonderlandIndex].name} · ${[wonderlandStatus(game),wonderEncounterHint(game)||WONDERLAND_FIELDS[wonderlandIndex].hint].filter(Boolean).join(' · ')}` : adventureIndex !== null ? `De avonturiers · ${adventureIndex + 1}. ${ADVENTURE_FIELDS[adventureIndex].name}${adventureLaunching ? ' · Raketlancering' : ''}` : game?.caveState?.active != null ? 'Grot · De uitgang is links' : campaignIndex !== null ? `${campaignKind === 'crazy' ? 'Gek veld' : 'Veld'} ${campaignIndex + 1} / 10 · ${currentFields()[campaignIndex].name}` : game?.challenge ? activeLevel().name : '');
  if (room?.mode === 'get-him') {
    const countdown = Math.ceil(game.getHim?.countdown || 0);
    setHUDText($('#network-status'), countdown > 0 ? `Get Him · Start over ${countdown}…`
      : `Get Him · Jij bent ${racePlayerName(p, room.race.index)}${p.respawn > 0 ? ' · Terug naar je start…' : ''}`);
  } else if (room) setHUDText($('#network-status'), `${room.code} · Jij bent ${(p?.appearance?.name || CHARACTER_NAMES[p?.character || character])}${p?.respawn > 0 ? ' · Terug bij de start…' : ''}`);
}
function updateGameHud() {
  if (!game) return;
  // Status widgets scan the world for nearby items; 15 updates/s keeps them current
  // without forcing those scans and DOM writes into every render frame.
  if (game.state === 'playing' && game.events.length === 0 && game.time >= lastHudTime && game.time - lastHudTime < 1 / 15) return;
  lastHudTime = game.time;
  updateVitalsHUD($('#vitals-status'), game.players?.filter(p => !p.departed) || [game.player], game.player);
  updateHUDCounters($('#game-hud'), game, adventureIndex !== null ? adventure : null);
  setHUDHidden($('#ravi-scores'), !game.ravi);
  if (game.ravi) {
    setHUDText($('#ravi-scores'), raviScoreSummary());
    if (game.ravi.seconds) {
      const remaining = Math.max(0, Math.ceil(game.ravi.seconds - game.time - 1e-8));
      setHUDText($('#game-time'), `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`);
    }
  }
  updatePowers();
}
function startGame() {
  endStroke(); endDrag(); beltStart = null;
  try {
    if (room?.role === 'guest' || room?.mode === 'get-him') return;
    if (raviField !== null) {
      game = createRaviGame(raviField, raviRoster);
      raviSecondCamera = 0;
      prepareGameUI();
      return;
    }
    if(worldPlaying&&requires3D(worlds.find(w=>w.id===worldPlaying.worldId)))assert3DCharacter({character,appearance:selectedAppearance()});
    game = room ? createCoopGame(networkLevel, character) : createGame(networkLevel || playLevel || level, { character });
    if (room) {
      game.players[0].appearance = normalizeAppearance(selectedAppearance());
      game.players[1].appearance = normalizeAppearance(remotePacket.appearance);
    } else { game.player.appearance = normalizeAppearance(selectedAppearance()); game.player.character = character; }
    if (wonderlandIndex !== null) prepareWonderlandGame(game, wonderlandIndex);
    if (adventureIndex !== null) {
      if (adventureLaunching) {
        Object.assign(game.player, { rocketStage: 'fuse', rocketFuse: 6.6, rocketLastCount: 6 }); game.rocketIntro = 2.4;
      } else { prepareAdventureGame(game, adventureIndex, adventure); adventure.power = null; persist(); }
    }
    if (room && !guestPresent) game.state = 'waiting';
  } catch (error) { toast(error.message); return; }
  prepareGameUI();
}
function prepareGameUI() {
  viewedRoom = null; keyCameraOrigin = null; lastHudTime = -1;
  resetInput(); accumulator = 0; hover = null;
  audio.clearEffects();
  audio.setMusic(null, false);
  audioUnderwater = false;
  roomAudioCues.length = 0;
  audio.unlock();
  sceneEffects.reset(game);
  $('#game-overlay').hidden = true; $('#game-hud').hidden = false; $('#mode-label').textContent = 'SPEELMODUS';
  $('#play-button').innerHTML = room ? 'Kamer verlaten' : '<span aria-hidden="true">▦</span> Verder bouwen';
  const isRace = room?.mode === 'get-him';
  $('#restart-button').hidden = $('#pause-button').hidden = isRace;
  $('#canvas-hint').textContent = isRace ? 'Spring op je tegenstander en race naar de vlag' : 'Spring op vijanden om ze te verslaan';
  $('#touch-controls').hidden = false; slider.disabled = true; scroll.style.overflowX = 'hidden'; scroll.style.overflowY = 'hidden';
  updateUI();
  scroll.scrollLeft = Math.max(0, (game.player.x / (activeLevel().width * TILE) * worldDisplayWidth) - scroll.clientWidth / 3);
  cameraPosition = scroll.scrollLeft;
  scroll.scrollTop = Math.max(0, game.player.y * worldDisplayHeight / (activeLevel().tiles.length * TILE) - scroll.clientHeight * .6);
  updateUI(); updateGameHud(); canvas.focus({ preventScroll: true });
}
function stopGame() {
  if (!game) return;
  audio.clearEffects();
  audio.setMusic(null, false);
  room?.close(); room = null; networkLevel = null; guestPresent = false; remotePacket = {}; remoteTaps = {};
  $('#room-dialog').close();
  raceLobby.close();
  wonderlandIndex = null;
  raviField = null; raviRoster = null;
  adventureIndex = null; adventureLaunching = false; adventureGameOver = false;
  worldPlaying = null;
  game = null; playLevel = null; campaignIndex = null; resetInput(); $('#game-overlay').hidden = true; $('#game-hud').hidden = true;
  sceneEffects.reset();
  $('#mode-label').textContent = 'BOUWMODUS'; $('#play-button').innerHTML = '<span aria-hidden="true">▶</span> Speel je level'; $('#restart-button').hidden = true;
  $('#pause-button').hidden = true;
  $('#canvas-hint').innerHTML = '<span aria-hidden="true">↔</span> Scroll opzij voor méér avontuur';
  $('#touch-controls').hidden = true; $('#context-hint').hidden = true; slider.disabled = false; scroll.style.overflowX = 'auto'; scroll.style.overflowY = 'auto'; updateUI();
}
function showResult() {
  if (!game) return;
  resetInput(); const state = game.state;
  $('#pause-button').disabled = room?.role === 'guest' || state !== 'paused';
  $('#game-overlay').hidden = false;
  $('#result-icon').textContent = state === 'won' ? '✦' : state === 'paused' ? 'Ⅱ' : '↻';
  $('#result-title').textContent = state === 'won' ? 'Hoera, de finish!' : state === 'paused' ? 'Even pauze' : 'Nog een sprong proberen?';
  $('#result-copy').textContent = state === 'won' ? `${room ? 'Jullie hebben' : 'Jij hebt'} ${game.coins} van de ${game.totalCoins} muntjes verzameld in ${Math.floor(game.time)} seconden.` : state === 'paused' ? (room?.role === 'guest' ? 'De andere speler heeft gepauzeerd. Jullie gaan samen verder.' : 'Je avontuur wacht op je. Ga verder wanneer je er klaar voor bent.') : 'Oefening baart helden. Probeer het opnieuw of maak je level iets makkelijker.';
  $('#retry-button').hidden = !!game.getHim;
  $('#retry-button').disabled = room?.role === 'guest';
  $('#return-button').textContent = room ? 'Kamer verlaten' : 'Verder bouwen';
  $('#retry-button').textContent = state === 'paused' ? 'Verder spelen ▶' : 'Nog een keer';
  $('#next-level').hidden = state !== 'won' || campaignIndex === null || campaignIndex >= currentFields().length - 1;
  if (game.ravi) {
    $('#return-button').textContent = 'Terug naar de wereldkaart';
    if (state !== 'paused') {
      $('#result-title').textContent = state === 'won' ? `${activeLevel().name} gehaald!` : 'Nog een poging?';
      $('#result-copy').textContent = raviScoreSummary();
      $('#next-level').hidden = state !== 'won';
      $('#next-level').textContent = 'Verder op de wereldkaart ▶';
      if (!game.ravi.settled) {
        raviMap.settle(game.ravi.id, state === 'won', Math.max(...(game.players || [game.player]).map(p => p.raviPoints)));
        game.ravi.settled = true;
      }
      (state === 'won' ? $('#next-level') : $('#retry-button')).focus({ preventScroll: true });
    }
    return;
  }
  if (game.getHim && state === 'won') {
    const winner = game.getHim.winner;
    $('#result-title').textContent = game.players[winner] === game.player ? 'Jij wint!' : `${racePlayerName(game.players[winner], winner)} wint!`;
    $('#result-copy').textContent = `De finishvlag is bereikt in ${game.time.toFixed(1).replace('.', ',')} seconden.`;
    $('#return-button').textContent = 'Terug naar kleine games';
    $('#return-button').focus();
  }
  if (state === 'won' && campaignIndex !== null) {
    if (campaignKind === 'crazy') {
      crazyProgress = Math.max(crazyProgress, Math.min(campaignIndex + 1, CRAZY_FIELDS.length - 1));
      if (campaignIndex === CRAZY_FIELDS.length - 1) crazyCompleted = true;
    } else {
      campaignProgress = Math.max(campaignProgress, Math.min(campaignIndex + 1, CAMPAIGN_FIELDS.length - 1));
      if (campaignIndex === CAMPAIGN_FIELDS.length - 1) campaignCompleted = true;
    }
    persist();
    $('#result-title').textContent = campaignIndex === 9 ? (campaignKind === 'crazy' ? 'Alle 10 gekke velden uitgespeeld!' : 'Alle 10 velden uitgespeeld!') : `Veld ${campaignIndex + 1} gehaald!`;
    $('#result-copy').textContent += campaignIndex === 9 ? ' Boaz en Ravi zijn echte avonturiers!' : ' Klaar voor het volgende avontuur?';
  }
  if (adventureIndex !== null) {
    const index = adventureIndex;
    $('#return-button').textContent = 'Terug naar de wereldkaart';
    $('#next-level').hidden = state !== 'won';
    $('#next-level').textContent = 'Verder op de wereldkaart ▶';
    if (!game.adventureSettled && state === 'won') {
      completeAdventure(adventure, index, game.coins); game.adventureSettled = true; persist();
    } else if (!game.adventureSettled && state === 'dead') {
      game.adventureSettled = true;
      if (adventure.lives > 0) adventure.lives--;
      else { adventureGameOver = true; audio.play('gameover'); }
      persist();
    }
    if (state === 'won') {
      $('#result-title').textContent = index === 11 ? 'De lavakoning is verslagen!' : `${ADVENTURE_FIELDS[index].name} gehaald!`;
      $('#result-copy').textContent += ' Je nieuwe routes staan op de wereldkaart. Muntjes tellen bij de eerste voltooiing mee voor je tas.';
    } else if (state === 'dead') {
      $('#result-copy').textContent = adventureGameOver ? 'Je levens zijn op. Rust even uit op de wereldkaart; daarna begin je met drie nieuwe extra levens.' : `Je hebt nog ${adventure.lives} extra levens. Probeer dit veld opnieuw of bezoek een winkel.`;
      if (adventureGameOver) $('#retry-button').textContent = 'Naar de wereldkaart';
    }
  } else $('#next-level').textContent = 'Volgend veld ▶';
  if (wonderlandIndex !== null) {
    $('#return-button').textContent = 'Terug naar Wonderland';
    $('#next-level').hidden = state !== 'won';
    $('#next-level').textContent = 'Verder door Wonderland ▶';
    if (state === 'won' && !game.wonderlandSettled) {
      completeWonderland(wonderland, wonderlandIndex); game.wonderlandSettled = true; persist();
      $('#result-title').textContent = wonderlandIndex === 14 ? 'Wonderland is gered!' : `${WONDERLAND_FIELDS[wonderlandIndex].name} gehaald!`;
      $('#result-copy').textContent += ' '+(game.wonderland.bossOutcome||'')+' Volg de nieuwe fonkelende routes op de kaart.';
    }
  }
  if (worldPlaying) {
    $('#return-button').textContent = 'Terug naar mijn wereld';
    $('#next-level').hidden = state !== 'won';
    $('#next-level').textContent = 'Verder op mijn wereldkaart ▶';
    if (state === 'won' && !game.worldSettled) {
      const world = worlds.find(w => w.id === worldPlaying.worldId);
      if (world && !world.completed.includes(worldPlaying.nodeId)) world.completed.push(worldPlaying.nodeId);
      game.worldSettled = true; persist();
    }
  }
  if (state === 'won' && game.challenge) {
    const result = challengeResult(game), players = game.players || [game.player];
    if (result.kind === 'coin-race') {
      $('#result-title').textContent = players.length === 1 ? 'Muntjesjacht klaar!' : result.winners.length > 1 ? 'Gelijkspel!' : `${(players[result.winners[0]].appearance?.name || CHARACTER_NAMES[players[result.winners[0]].character])} wint!`;
      $('#result-copy').textContent = players.map((p, i) => `${(p.appearance?.name || CHARACTER_NAMES[p.character || character])}: ${result.scores[i]} muntjes`).join(' · ');
    } else {
      $('#result-title').textContent = result.success ? 'Samen de schat gevonden!' : 'Nog een gezamenlijke poging?';
      $('#result-copy').textContent = `${game.coins} van de ${game.challenge.target} muntjes verzameld in ${Math.floor(game.time)} seconden.`;
    }
  }
}
async function openWorld3D(world,node,mode) {
  if(room||roomBusy){toast('Verlaat eerst de speelkamer om een 3D-veld te openen.');return;}
  const identity={character,appearance:selectedAppearance()};
  if(!canEnter3D(identity)){chooseStartingCharacter(()=>openWorld3D(world,node,mode),{require3D:true});return;}
  try {
    const {openPlatformer3D}=await import('./games/platformer3d/shell.mjs?v=babylon-1');
    await openPlatformer3D({level:node.level,identity,mode,onSave(next){saveWorldNodeLevel(world,node.id,next);return persist();},onComplete(){if(!world.completed.includes(node.id)){world.completed.push(node.id);persist();}},onExit(result){
      if(result.won&&!world.completed.includes(node.id)){world.completed.push(node.id);persist();}
      worldEditor.open(mode==='edit'?'edit':'play',world.id);
    }});
  } catch(error){toast(error.message);worldEditor.open(mode,world.id);}
}
function playWorldField(world,node){
  if(requires3D(world)&&!canEnter3D({character,appearance:selectedAppearance()})){chooseStartingCharacter(()=>playWorldField(world,node),{require3D:true});return;}
  if(node.level.kind==='platformer3d'){openWorld3D(world,node,'play');return;}
  if(!positions(node.level,10).length||!positions(node.level,11).length){toast('Plaats eerst een startplek en een finishvlag in dit veld.');worldEditor.open('edit',world.id);return;}
  worldPlaying={worldId:world.id,nodeId:node.id};playLevel=clone(node.level);campaignIndex=null;adventureIndex=null;wonderlandIndex=null;startGame();
}
const worldEditor = setupWorldEditor({
  worlds: () => worlds, selectedWorld: () => selectedWorldId,
  selectWorld: id => { selectedWorldId = id; }, save: persist, warn: toast, confirm: confirmAction,
  editField: (world, node) => {
    if(node.level.kind==='platformer3d'){openWorld3D(world,node,'edit');return;}
    const backup = worldDraftBackup || clone(level);
    const backupId = worldDraftBackup ? worldDraftBackupId : currentLevelId;
    replaceLevel(node.level, { standalone: false });
    worldDraftBackupId = backupId;
    worldDraftBackup = backup; worldEditing = { worldId: world.id, nodeId: node.id };
    undoStack = []; redoStack = []; makePalette(); updateUI(); persist();
    toast(`Je richt ‘${node.level.name}’ in. Gebruik Wereldkaart om terug te gaan.`);
    canvas.focus({ preventScroll: true });
  },
  playField: playWorldField
});
function openWorldMap(mode = 'edit', nodeId = null, worldId = null) {
  if (room || roomBusy) { toast('Verlaat eerst de speelkamer om je wereld te openen.'); return; }
  const context = worldPlaying || worldEditing;
  syncWorldDraft();
  if (worldEditing && worldDraftBackup) {
    const backup = clone(worldDraftBackup); replaceLevel(backup, { id: worldDraftBackupId, standalone: !!worldDraftBackupId }); worldDraftBackupId = null; undoStack = []; redoStack = []; makePalette();
  } else stopGame();
  if (worldId) selectedWorldId = worldId;
  else if (context && !nodeId) selectedWorldId = context.worldId;
  closeMenu(); persist(); updateUI(); worldEditor.open(mode, selectedWorldId, nodeId);
}
$('#world-menu-edit').addEventListener('click',() => openWorldMap('edit'));
$('#world-menu-play').addEventListener('click',() => openWorldMap('play'));
$('#back-to-world').addEventListener('click', () => game?.ravi ? returnRaviMap() : openWorldMap(worldPlaying ? 'play' : 'edit'));
const smallGames = setupSmallGames({
  services: { hero, drawTile },
  participants: count => participantRoster(count, { character, appearance: selectedAppearance() }),
  onlineGame: () => raceLobby.openSetup()
});
const raceLobby = setupGetHimLobby({
  fields: CAMPAIGN_FIELDS,
  create: index => enterRoom('create', '', seedTerrainLevel(campaignLevel(index)), 'get-him'),
  join: code => enterRoom('join', code, level, 'get-him'),
  command: getHimCommand,
  back() {
    if (room?.race?.started) raceLobby.close();
    else leaveGetHim();
  },
  leave: leaveGetHim
});
function leaveGetHim() {
  stopGame();
  raceLobby.close();
  smallGames.open();
}
function getHimDisconnected(message) {
  stopGame();
  raceLobby.openSetup();
  raceLobby.error(message);
}
const encounterFlow=createPlatformEncounters({
  getGame:()=>game,isOnline:()=>!!room||roomBusy,
  participants:()=>participantRoster(1,{character:game?.player.character||character,appearance:game?.player.appearance||selectedAppearance()}),
  release(){
    resetInput();accumulator=0;gameDepthCache.dispose();gameBackgroundRaster.dispose();
    releasePlatformSprites();releaseCharacterComposites();canvas.width=1;canvas.height=1;
  },
  restore(){resetInput();accumulator=0;lastTime=performance.now();updateUI();canvas.focus({preventScroll:true});},
  launch:request=>smallGames.play(request)
});
// Entry point for future pipe/door encounters. Rewards remain the caller's responsibility.
async function startMiniGameEncounter(gameId,origin,options={}){
  return encounterFlow.enter(gameId,origin,options);
}
let homeIndex = 0;
const homeButtons = () => $$('[data-home]');
function openHome() {
  pauseForDialog();
  $('[data-home-progress="wonderland"]').textContent = `${wonderland.completed.length} / ${WONDERLAND_FIELDS.length} velden gehaald`;
  $('[data-home-progress="adventure"]').textContent = `${adventure.completed.length} / 12 velden gehaald`;
  $('[data-home-progress="regular"]').textContent = campaignCompleted ? 'Alle 10 gehaald · speel opnieuw' : `Verder bij veld ${campaignProgress + 1} van 10`;
  $('[data-home-progress="crazy"]').textContent = crazyCompleted ? 'Alle 10 gehaald · speel opnieuw' : `Verder bij veld ${crazyProgress + 1} van 10`;
  $('[data-home-progress="ravis-world"]').textContent = `${raviMap.completed()} / ${RAVI_FIELDS.length} velden gehaald`;
  const startScreen = $('#start-screen');
  startScreen.showModal();
  homeButtons()[homeIndex].focus({ preventScroll: homeIndex === 0 });
  if (homeIndex === 0) startScreen.scrollTop = 0;
}
function moveHome(direction) {
  const columns = getComputedStyle($('#start-screen .start-grid')).gridTemplateColumns.split(/\s+/).length;
  const delta = {left:-1,right:1,up:-columns,down:columns}[direction];
  homeIndex=(homeIndex+delta+homeButtons().length)%homeButtons().length;homeButtons()[homeIndex].focus();
}
$('#home-button').addEventListener('click',openHome);
$('#start-screen').addEventListener('focusin',event=>{const i=homeButtons().indexOf(event.target);if(i>=0)homeIndex=i;});
$('#start-screen').addEventListener('keydown',event=>{const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[event.code];if(dir){event.preventDefault();moveHome(dir);}});
for(const button of homeButtons())button.addEventListener('click',()=>{
  $('#start-screen').close();
  const kind=button.dataset.home;
  if(!['settings','builder'].includes(kind))stopGame();
  audio.play('menu');
  const launch = () => {
  if (kind === 'ravis-world') {
    if (globalThis.braviosOffline) raviMap.open();
    else location.assign(publicURL('ravis-world/'));
  }
  else if(kind==='wonderland')wonderlandMap.open();
  else if(kind==='adventure')adventureMap.open();
  else if(kind==='three'){
    try{
      const world=getOrCreateExampleWorld3D(worlds);
      openWorldMap('play');$('#world-editor-dialog').close();selectedWorldId=world.id;persist();
      openWorld3D(world,world.nodes.find(n=>n.level?.kind==='platformer3d'),'play');
    }catch(error){toast(error.message);openHome();}
  }
  else if(kind==='worlds')openWorldMap('edit');
  else if(kind==='my-fields')showLibrary();
  else if(kind==='my-worlds')showWorldLibrary();
  else if(kind==='regular')startCampaign(campaignCompleted?0:campaignProgress,'regular',false);
  else if(kind==='crazy')startCampaign(crazyCompleted?0:crazyProgress,'crazy',false);
  else if(kind==='minis')smallGames.open();
  else if(kind==='builder'){stopGame();canvas.focus();}
  else {
    $('#settings-dialog').showModal();
    if(kind==='together') { const section=$('[data-section="together"]').closest('details');section.open=true;section.parentElement.closest('details').open=true; }
  }
  };
  if(['wonderland','adventure','regular','crazy','minis','together','three'].includes(kind))chooseStartingCharacter(launch,{require3D:kind==='three'});
  else launch();
});
function raviParticipants(count) {
  const roster = participantRoster(count, { character, appearance: selectedAppearance() });
  if (count === 2 && raviSecondChoice) {
    const { id, appearance } = raviSecondChoice;
    Object.assign(roster[1], appearance ? { appearance } : { character: id });
  }
  return roster;
}
const raviMap = setupRaviMap({
  launch(id, count) {
    raviField = id;
    raviRoster = raviParticipants(count);
    startGame();
    if (!game) { raviField = null; raviRoster = null; raviMap.open(); }
  },
  leave() { if (raviPage) location.assign(publicURL('')); else openHome(); },
  chooseCharacter: (index, refresh) => index ? chooseStartingCharacter(refresh, {
    selectionId: raviSecondChoice?.id || raviParticipants(2)[1].character,
    onSelect: choice => { raviSecondChoice = choice; }
  }) : chooseStartingCharacter(refresh),
  characterName(index) {
    const player = raviParticipants(2)[index];
    return player.appearance?.name || CHARACTER_NAMES[player.character];
  },
  portrait: () => characterPortrait(selectedAppearance()) || assetURL(CHARACTER_PROFILES[character].portrait)
});
function returnRaviMap() { stopGame(); raviMap.open(); }
const wonderlandMap = setupWonderlandMap({state:()=>wonderland,save:persist,launch:startWonderland});
function returnWonderlandMap() { stopGame(); wonderlandMap.open(); }
function startWonderland(index) {
  if(game || room || !wonderlandUnlocked(wonderland,index))return;
  wonderlandIndex=index; wonderland.position=index; campaignIndex=null;
  playLevel=seedTerrainLevel(wonderlandLevel(index)); persist(); startGame();
}
$('#wonderland-start').addEventListener('click',()=>{if(game||room)return;chooseStartingCharacter(()=>wonderlandMap.open());});
const adventureMap = setupAdventureMap({ state: () => adventure, save: persist, launch: startAdventure, character: () => character, appearance: selectedAppearance });
function returnAdventureMap() {
  const exhausted = adventureGameOver; stopGame();
  if (exhausted) { adventure.lives = 3; persist(); }
  adventureMap.open();
}
function startAdventure(index) {
  if (game || room || !adventureUnlocked(adventure, index)) return;
  adventureIndex = index; adventure.position = index; campaignIndex = null;
  adventureLaunching = ADVENTURE_FIELDS[index].kind === 'moon'; adventureGameOver = false;
  if (adventure.lives === 0) adventure.lives = 3;
  if (adventureLaunching) {
    playLevel = blankLevel(40); playLevel.name = 'Raketbasis · Op weg naar de maan';
    playLevel.tiles[13][7] = 44;
  } else playLevel = seedTerrainLevel(adventureLevel(index));
  persist(); startGame();
}
$('#adventure-start').addEventListener('click', () => { if (game || room) return; chooseStartingCharacter(()=>adventureMap.open()); });
function startCampaign(index, kind = 'regular', choose = true) {
  if (game || room) return;
  if (choose) { chooseStartingCharacter(() => startCampaign(index, kind, false)); return; }
  closeMenu(); campaignKind = kind; campaignIndex = index; playLevel = seedTerrainLevel(currentCampaignLevel(index)); startGame();
}
function makePlayMenu() {
  CAMPAIGN_FIELDS.forEach((field, i) => {
    const button = document.createElement('button'); button.className = 'campaign-field'; button.dataset.campaign = i;
    const title = document.createElement('strong'); title.textContent = `${i + 1}. ${field.name}`;
    const hint = document.createElement('small'); hint.textContent = field.hint;
    const image = document.createElement('canvas'); image.width = 320; image.height = 140; image.dataset.campaignPreview = i; image.setAttribute('aria-hidden', 'true');
    button.append(image, title, hint); $('#campaign-fields').append(button);
  });
  CRAZY_FIELDS.forEach((field, i) => {
    const button = document.createElement('button'); button.className = 'campaign-field'; button.dataset.crazy = i;
    const title = document.createElement('strong'); title.textContent = `${i + 1}. ${field.name}`;
    const hint = document.createElement('small'); hint.textContent = field.hint;
    const image = document.createElement('canvas'); image.width = 320; image.height = 140; image.dataset.crazyPreview = i; image.setAttribute('aria-hidden', 'true');
    button.append(image, title, hint); $('#crazy-fields').append(button);
  });
  TOGETHER_FIELDS.forEach(field => {
    const card = document.createElement('article'); card.className = 'together-card';
    const title = document.createElement('h3'); title.textContent = field.name;
    const hint = document.createElement('p'); hint.textContent = field.hint;
    const actions = document.createElement('div'); actions.className = 'menu-actions';
    const practice = document.createElement('button'); practice.className = 'button'; practice.dataset.together = field.id; practice.textContent = 'Alleen oefenen';
    const together = document.createElement('button'); together.className = 'button primary'; together.dataset.togetherRoom = field.id; together.textContent = 'Maak een kamer';
    actions.append(practice, together); card.append(title, hint, actions); $('#together-fields').append(card);
  });
}
makePlayMenu();
$('#campaign-start').addEventListener('click', () => startCampaign(campaignCompleted ? 0 : campaignProgress));
$('#crazy-start').addEventListener('click', () => startCampaign(crazyCompleted ? 0 : crazyProgress, 'crazy'));
for (const button of $$('[data-crazy]')) button.addEventListener('click', () => startCampaign(Number(button.dataset.crazy), 'crazy'));
$('#next-level').addEventListener('click', () => {
  if (game?.ravi) { returnRaviMap(); return; }
  if (wonderlandIndex !== null) { returnWonderlandMap(); return; }
  if (worldPlaying) { openWorldMap('play'); return; }
  if (adventureIndex !== null) { returnAdventureMap(); return; }
  if (game?.state !== 'won' || campaignIndex === null || campaignIndex >= 9) return;
  campaignIndex++; playLevel = seedTerrainLevel(currentCampaignLevel(campaignIndex)); startGame();
});
for (const button of $$('[data-campaign]')) button.addEventListener('click', () => startCampaign(Number(button.dataset.campaign)));
for (const button of $$('[data-together]')) button.addEventListener('click', () => {
  if (game || room) return;
  chooseStartingCharacter(() => { playLevel = seedTerrainLevel(togetherLevel(button.dataset.together)); startGame(); });
});
for (const button of $$('[data-together-room]')) button.addEventListener('click', () => enterRoom('create', '', seedTerrainLevel(togetherLevel(button.dataset.togetherRoom))));
function togglePause() {
  if (room?.role === 'guest' || room?.mode === 'get-him') return;
  if (!game || (game.state !== 'playing' && game.state !== 'paused')) return;
  if (game.state === 'playing') { game.state = 'paused'; showResult(); }
  else { game.state = 'playing'; resetInput(); $('#game-overlay').hidden = true; canvas.focus({ preventScroll: true }); }
}
function pauseForDialog() { if (game?.state === 'playing') togglePause(); }
$('#play-button').addEventListener('click', () => worldPlaying ? openWorldMap('play') : room?.mode === 'get-him' ? leaveGetHim() : game ? stopGame() : chooseStartingCharacter(startGame));
$('#restart-button').addEventListener('click', startGame);
$('#pause-button').addEventListener('click', togglePause);
$('#retry-button').addEventListener('click', () => adventureGameOver ? returnAdventureMap() : game?.state === 'paused' ? togglePause() : startGame());
$('#return-button').addEventListener('click', () => game?.ravi ? returnRaviMap() : room?.mode === 'get-him' ? leaveGetHim() : wonderlandIndex !== null ? returnWonderlandMap() : worldPlaying ? openWorldMap('play') : adventureIndex !== null ? returnAdventureMap() : stopGame());
function roomError(message = '') { $('#room-error').textContent = message; $('#room-error').hidden = !message; }
function showRoom() {
  closeMenu(); roomError();
  if (room?.mode === 'get-him') { raceLobby.openRoom(room, networkLevel.name); return; }
  $('#join-room-form').hidden = !!room; $('#room-details').hidden = !room;
  if (room) { $('#room-code').textContent = room.code; $('#start-room').hidden = room.role === 'guest'; }
  $('#room-dialog').showModal();
}
function receiveRoom(result) {
  if (!room) return;
  if (result.reconnecting) { $('#network-status').textContent = `${room.code} · Verbinding herstellen…`; return; }
  if (room.mode === 'get-him') { receiveGetHim(result); return; }
  if (room.role === 'host') {
    guestPresent = result.guestPresent; remotePacket = result.input || {};
    if (guestPresent) game.players[1].appearance = normalizeAppearance(remotePacket.appearance);
    $('#room-message').textContent = guestPresent ? `${(game.players[1].appearance?.name || CHARACTER_NAMES[game.players[1].character])} is aangesloten. Jullie kunnen samen spelen!` : 'Wachten op de tweede speler…';
    $('#start-room').disabled = !guestPresent || game.state === 'playing';
    if (!guestPresent && game.state === 'playing') togglePause();
  } else {
    $('#room-message').textContent = 'Je bent aangesloten. De andere speler start het avontuur.';
    if (!result.hostPresent) { $('#network-status').textContent = `${room.code} · Wachten op de andere speler…`; return; }
    if (result.snapshot && result.frame > lastRoomFrame) {
      lastRoomFrame = result.frame;
      const previous = game.state, previousAppearance = JSON.stringify(game.player.appearance);
      game = unpackCoopGame(result.snapshot);
      playRoomCues(result.snapshot);
      if (JSON.stringify(game.player.appearance) !== previousAppearance) updateUI();
      if (game.state === 'playing') { $('#game-overlay').hidden = true; $('#room-dialog').close(); }
      else if (game.state !== previous && ['paused', 'won'].includes(game.state)) showResult();
      updateGameHud();
    }
  }
}
function receiveGetHim(result) {
  const { started: wasStarted, finished: wasFinished } = room.race;
  room.race = result.race;
  raceLobby.update(room.race, room.role === 'host');
  if (!room.race.started) return;
  if (room.role === 'host') {
    room.raceInputs = result.inputs;
    if (!wasStarted) {
      game = createGetHimGame(networkLevel, room.race.players);
      room.raceTaps = game.players.map(() => ({}));
      raceLobby.close();
      prepareGameUI();
    }
    game.players.forEach((player, index) => {
      if (room.race.players[index].active || player.departed) return;
      Object.assign(player, { departed: true, respawn: 1, mounted: null });
    });
    if (game.state === 'playing' && !room.race.players.slice(1).some(player => player.active)) {
      getHimDisconnected('De uitdagers hebben de kamer verlaten.');
    }
    if (room?.race.finished && !wasFinished) showResult();
    return;
  }
  if (!result.snapshot || result.frame <= lastRoomFrame) return;
  const previous = game.state;
  lastRoomFrame = result.frame;
  game = unpackCoopGame(result.snapshot, room.race.index);
  if (previous === 'waiting') {
    raceLobby.close();
    prepareGameUI();
  }
  playRoomCues(result.snapshot);
  if (game.state === 'won' && previous !== 'won') showResult();
  updateGameHud();
}
async function getHimCommand(command) {
  if (room?.mode !== 'get-him' || room.role !== 'host' || room.race.started || roomBusy) return;
  roomBusy = true; raceLobby.setBusy(true); raceLobby.error();
  try { await roomRequest({ action: 'sync', code: room.code, token: room.token, command }); }
  catch (error) { raceLobby.error(error.message); }
  finally { roomBusy = false; raceLobby.setBusy(false); }
}
async function enterRoom(action, code = '', sourceLevel = level, mode = null) {
  if (roomBusy || room || game) return;
  roomBusy = true; roomError(); updateUI(); $('#join-room-form button').disabled = true;
  if (mode === 'get-him') { raceLobby.error(); raceLobby.setBusy(true); }
  try {
    if (action === 'create') createGame(sourceLevel);
    const sharedLevel = clone(sourceLevel);
    const identity = { character, appearance: selectedAppearance() };
    const result = await roomRequest(action === 'create' ? { action, level: sharedLevel, mode, ...identity } : { action, code, mode, ...identity });
    networkLevel = action === 'create' ? sharedLevel : validateLevel(result.level);
    guestPresent = false; remotePacket = {}; remoteTaps = {}; lastRoomFrame = -1;
    roomAudioSequence = 0;
    heardRoomAudio = Number.isSafeInteger(result.snapshot?.audioCues?.at?.(-1)?.[0]) ? result.snapshot.audioCues.at(-1)[0] : 0;
    Object.assign(tapCounts, { jump: 0, fire: 0, mount: 0, pipe: 0, special: 0 });
    const isRace = result.mode === 'get-him';
    if (isRace) {
      game = createGame(networkLevel, { character });
      game.player.appearance = normalizeAppearance(selectedAppearance());
      game.state = 'waiting';
    } else {
      game = result.snapshot ? unpackCoopGame(result.snapshot) : createCoopGame(networkLevel, action === 'create' ? character : result.character);
      if (!result.snapshot) game.state = 'waiting';
      if (action === 'join') game.player = game.players[1];
      else game.players[0].appearance = normalizeAppearance(selectedAppearance());
    }
    room = new RoomConnection({ code: result.code, token: result.token, role: result.role, mode: result.mode, race: result.race },
      () => {
        if (room.role === 'guest') return { input: { ...input, appearance: selectedAppearance(), taps: { ...tapCounts } } };
        if (isRace && (!game.getHim || room.race.finished)) return {};
        const recent = performance.now() - 1200;
        const audioCues = roomAudioCues.filter(cue => cue.at >= recent).map(cue => cue.entry);
        return { snapshot: { ...packCoopGame(game), audioCues } };
      },
      receiveRoom, error => {
        const message = error.message || 'De verbinding is verbroken. Maak een nieuwe kamer.';
        if (isRace) getHimDisconnected(message);
        else { stopGame(); toast(message); }
      });
    prepareGameUI();
    if (isRace) {
      $('#room-dialog').close();
      raceLobby.openRoom(room, networkLevel.name);
    } else {
      showRoom();
      $('#room-message').textContent = room.role === 'host' ? 'Wachten op de tweede speler…' : 'Je bent aangesloten. De andere speler start het avontuur.';
      $('#start-room').disabled = true;
    }
    room.poll();
  } catch (error) {
    if (mode === 'get-him') raceLobby.error(error.message);
    else { roomError(error.message); toast(error.message); }
  } finally {
    roomBusy = false; $('#join-room-form button').disabled = false; updateUI();
    if (mode === 'get-him') raceLobby.setBusy(false);
  }
}
$('#create-room').addEventListener('click', () => enterRoom('create'));
$('#join-room').addEventListener('click', showRoom);
$('#show-room').addEventListener('click', showRoom);
$('#join-room-form').addEventListener('submit', event => { event.preventDefault(); enterRoom('join', $('#room-code-input').value.trim().toUpperCase()); });
$('#start-room').addEventListener('click', () => {
  if (room?.role !== 'host' || !guestPresent) return;
  if (game.state === 'paused') togglePause(); else startGame();
  $('#room-dialog').close(); $('#start-room').disabled = true;
});
$('#leave-room').addEventListener('click', stopGame);
document.addEventListener('keydown', event => {
  if (event.code === 'F9' && !event.repeat) {
    event.preventDefault(); toggleDepthLayers(); return;
  }
  if (event.code === 'F8' && !event.repeat) {
    event.preventDefault(); frameRateOutput.hidden = !frameRateOutput.hidden;
    renderProbeControls.hidden = frameRateOutput.hidden;
    frameRateMeter.reset(); frameRateOutput.textContent = 'FPS meten…'; return;
  }
  if ($('#world-shell').inert) return;
  if ($('dialog[open]') || event.target.matches('input,select,textarea')) return;
  if (!game && beltStart && event.code === 'Escape') { beltStart = null; toast('Plaatsen van de band geannuleerd.'); return; }
  if (!game && expandedGroup && event.code === 'Escape') {
    const groupId = expandedGroup; expandedGroup = null; makePalette(); $(`[data-expand="${groupId}"]`).focus(); return;
  }
  if (!event.ctrlKey && !event.metaKey && event.code === 'KeyH') { toggleInterface(); return; }
  if (event.code === 'Escape') { togglePause(); return; }
  if (game) {
    if (game.ravi && game.players && Object.hasOwn(raviSecondKeys, event.code)) {
      event.preventDefault();
      if (!keys.has(event.code)) raviSecondActions.add(raviSecondKeys[event.code]);
      keys.add(event.code);
      return;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyX', 'KeyR', 'KeyE', 'KeyC', 'Space', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
      event.preventDefault();
      if (game.state === 'playing' && !keys.has(event.code) && actionKeys[event.code]) queueAction(actionKeys[event.code]);
      if (game.state === 'playing' && !keys.has(event.code) && event.code === 'ArrowDown') queueAction('mount');
      keys.add(event.code); updateInput();
    }
  } else {
    if ((event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); undo(event.shiftKey); }
    else if ((event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); undo(true); }
    else if (!event.ctrlKey && !event.metaKey && event.code === 'KeyV') setTool('enemy');
    else if (!event.ctrlKey && !event.metaKey && event.code === 'KeyB') setTool('paint');
    else if (!event.ctrlKey && !event.metaKey && event.code === 'KeyE') setTool('erase');
  }
});
document.addEventListener('keyup', event => { keys.delete(event.code); updateInput(); });
for (const button of $$('[data-key]')) {
  button.addEventListener('pointerdown', event => {
    if (!game || game.state !== 'playing') return;
    event.preventDefault(); button.setPointerCapture(event.pointerId);
    const key = button.dataset.key;
    touchKeys.set(event.pointerId, key);
    if (key.startsWith('p2-')) raviSecondActions.add(key.slice(3));
    else if (['left', 'right', 'jump', 'fire', 'mount', 'pipe', 'special', 'crouch'].includes(key)) queueAction(key);
    updateInput();
  });
  const release = event => { touchKeys.delete(event.pointerId); updateInput(); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}
window.addEventListener('blur', () => { resetInput(); pauseForDialog(); endStroke(); endDrag(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { resetInput(); pauseForDialog(); persist(); } });
window.addEventListener('pagehide', () => { persist(); room?.close(); });
function pollController() {
  const characterOpen = $('#starting-character-dialog').open;
  const wonderOpen = wonderlandMap.isOpen(), mapOpen = adventureMap.isOpen(), homeOpen = $('#start-screen').open, miniOpen = smallGames.isOpen();
  const raceOpen = raceLobby.isOpen(), raviOpen = raviMap.isOpen();
  const enabled = !document.hidden && document.hasFocus() && (characterOpen || raviOpen || wonderOpen || mapOpen || homeOpen || miniOpen || raceOpen || !$('#world-shell').inert && !$('dialog[open]') && !document.activeElement?.matches('input,select,textarea'));
  const sample = controller.poll(navigator, enabled);
  const secondMiniSample = secondMiniController.poll(navigator, enabled && (miniOpen || !!game?.ravi && !!game.players), controller.index);
  const status = $('#controller-status');
  const label = sample.status === 'connected' ? `Controller verbonden: ${sample.name}`
    : sample.status === 'unsupported' ? 'Deze controller heeft geen standaardindeling. Gebruik een controller met Xbox- of PlayStation-indeling.'
    : sample.status === 'unavailable' ? 'Controller niet beschikbaar. Open Bravios via HTTPS of localhost en probeer opnieuw.'
    : 'Verbind je controller en druk op een knop om hem te activeren.';
  if (status.textContent !== label) status.textContent = label;
  if (characterOpen) {
    controllerInput = emptyGamepadControls(); updateInput();
    const buttons = [...$('#starting-character-list').children];
    for (const action of sample.pressed) {
      const direction = { left: -1, right: 1, up: -1, pipe: 1 }[action];
      const index = Math.max(0, buttons.indexOf(document.activeElement));
      if (direction) buttons[(index + direction + buttons.length) % buttons.length]?.focus();
      else if (action === 'jump' || action === 'pause') buttons[index]?.click();
      else if ((action === 'fire' || action === 'cancel')) $('#starting-character-dialog').close();
    }
    return;
  }
  if (homeOpen || miniOpen) {
    controllerInput=emptyGamepadControls();updateInput();
    if(miniOpen)smallGames.handleController(sample, secondMiniSample);
    else for(const action of sample.pressed) { const dir={left:'left',right:'right',up:'up',pipe:'down'}[action];if(dir)moveHome(dir);else if(action==='jump'||action==='pause')homeButtons()[homeIndex].click();else if((action==='fire'||action==='cancel'))$('#start-screen').close(); }
    return;
  }
  if (raviOpen) { raviMap.handleController(sample); controllerInput = emptyGamepadControls(); updateInput(); return; }
  if (wonderOpen) { wonderlandMap.handleController(sample); controllerInput = emptyGamepadControls(); updateInput(); return; }
  if (mapOpen) { adventureMap.handleController(sample); controllerInput = emptyGamepadControls(); updateInput(); return; }
  if (raceOpen) { controllerInput = emptyGamepadControls(); updateInput(); raceLobby.handleController(sample); return; }
  if (sample.pressed.includes('pause')) {
    if (!game && !raviPage) startGame();
    else togglePause();
  } else if (sample.pressed.includes('jump') && room?.race?.finished && game?.state === 'won') {
    leaveGetHim();
  } else if (sample.pressed.includes('jump') && game && !game.getHim && ['won', 'dead'].includes(game.state) && room?.role !== 'guest') {
    if (!$('#next-level').hidden) $('#next-level').click();
    else $('#retry-button').click();
  }
  controllerInput = game?.state === 'playing' ? sample.controls : emptyGamepadControls();
  if (game?.ravi && game.players && game.state === 'playing') {
    raviSecondPad = secondMiniSample.controls;
    for (const action of secondMiniSample.pressed) if (action in raviSecondPad) raviSecondActions.add(action);
  }
  updateInput();
  if (game?.state === 'playing') {
    for (const action of sample.pressed) if (['left', 'right', 'jump', 'fire', 'mount', 'pipe', 'special'].includes(action)) queueAction(action);
  }
}
function animate(timestamp) {
  if (!frameRateOutput.hidden && !document.hidden) {
    const measurement = frameRateMeter.sample(timestamp);
    if (measurement) frameRateOutput.textContent = `${measurement.fps.toFixed(1)} FPS · langste beeld ${Math.round(measurement.longestMs)} ms` + (renderProbe ? ` · dieptelagen ${depthLayers ? 'aan' : 'uit'} · achtergrond ${lightBackground ? (gameBackgroundRaster.failedSize ? '100% (terugval)' : `${Math.round(backgroundResolutionScale * 100)}%`) : '100%'} · ${canvas.width}×${canvas.height} · laatste spel/UI ${renderProbeCost.logicMs.toFixed(1)} ms · tekenaanroepen ${renderProbeCost.drawMs.toFixed(1)} ms` : '');
  }
  const probeStarted = renderProbe ? performance.now() : 0;
  pollController();
  const elapsed = Math.min((timestamp - lastTime) / 1000 || 0, .05); lastTime = timestamp;
  if (game?.state === 'playing') {
    if (room?.role !== 'guest') {
      game.bubbleViewTop = scroll.scrollTop / (worldDisplayWidth / (activeLevel().width * TILE));
      const reach = scroll.clientWidth / (worldDisplayWidth / (activeLevel().width * TILE)) * .5;
      for (const p of game.players || [game.player]) p.fartLength = reach;
    }
    accumulator += room?.role === 'guest' ? 0 : elapsed;
    while (accumulator >= 1 / 120 && game.state === 'playing') {
      // Keep quick taps until the next physics step, even if released between frames.
      const stepInput = { ...input };
      for (const action of pendingActions) stepInput[action] = true;
      pendingActions.clear();
      if (game.ravi) stepRaviGame(game, [stepInput, game.players ? takeRaviSecondInput() : null]);
      else if (game.getHim) {
        const others = room.raceTaps.slice(1).map((taps, i) => remoteControls(room.raceInputs[i + 1], taps));
        stepCoopGame(game, [stepInput, ...others], 1 / 120);
      } else if (room) stepCoopGame(game, [stepInput, remoteControls(remotePacket, remoteTaps)], 1 / 120);
      else stepGame(game, stepInput, 1 / 120);
      accumulator -= 1 / 120;
      playGameCues(game.events);
    }
    if (adventureLaunching && !game.player.rocketStage && game.rocketIntro <= 0) {
      adventureLaunching = false; playLevel = seedTerrainLevel(adventureLevel(adventureIndex)); startGame();
    }
    const roomView = game.caveState?.active ?? 'outside';
    if (viewedRoom !== roomView) { viewedRoom = roomView; updateUI(); sceneEffects.reset(game); cameraPosition = 0; scroll.scrollTop = 0; }
    cameraPosition = followCamera(cameraPosition, game.player, worldDisplayWidth / (activeLevel().width * TILE), scroll.clientWidth, worldDisplayWidth, elapsed, motionPreference.matches);
    scroll.scrollLeft = cameraPosition;
    const scale = worldDisplayHeight / (activeLevel().tiles.length * TILE);
    scroll.scrollTop = Math.max(0, Math.min(worldDisplayHeight - scroll.clientHeight, (game.player.y + game.player.h / 2) * scale - scroll.clientHeight * .6));
    if (game.ravi && game.players) {
      raviSecondCamera = followCamera(raviSecondCamera, game.players[1], scale, raviSecondView.clientWidth, worldDisplayWidth, elapsed, motionPreference.matches);
    }
    if (game.keyReveal) {
      keyCameraOrigin ||= { x: scroll.scrollLeft, y: scroll.scrollTop };
      const door = game.keyReveal.door;
      const target = { x: Math.max(0, Math.min(worldDisplayWidth - scroll.clientWidth, (door.x + .5) * TILE * scale - scroll.clientWidth / 2)), y: Math.max(0, Math.min(worldDisplayHeight - scroll.clientHeight, (door.y + .5) * TILE * scale - scroll.clientHeight / 2)) };
      const frame = keyCameraFrame(game.keyReveal, keyCameraOrigin, target, motionPreference.matches);
      scroll.scrollLeft = frame.x; scroll.scrollTop = frame.y; cameraPosition = frame.x;
    } else keyCameraOrigin = null;
    sceneEffects.observe(game, motionPreference.matches);
    updateGameHud();
    if (game.state !== 'playing' && !game.getHim) showResult();
  } else accumulator = 0;
  updateWorldAudio();
  if (raviMap.isOpen() || $('#start-screen').open || smallGames.isOpen() || $('#platformer3d-dialog') || document.hidden) { gameDepthCache.dispose(); gameBackgroundRaster.dispose(); renderQuality.reset(); requestAnimationFrame(animate); return; }
  if ($('dialog[open]')) renderQuality.reset();
  // Keep the raster fixed during the layer comparison: change one variable only.
  else if (!renderProbe && renderQuality.observe(timestamp, screenDensity)) resizeWorldRaster();
  const pixelsPerUnit = worldDisplayWidth / (activeLevel().width * TILE);
  const probeDrawStarted = renderProbe ? performance.now() : 0;
  const centerX = game?.ravi ? Math.max(0, (scroll.clientWidth - worldDisplayWidth) / 2) : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(renderResolution, 0, 0, renderResolution, (centerX - scroll.scrollLeft) * screenDensity, -scroll.scrollTop * screenDensity);
  gameDepthCache.scale = renderResolution * backgroundResolutionScale;
  drawWorld(ctx, activeLevel(), { grid, game, beltStart, time: game ? game.time : timestamp / 1000, hover, character, effects: sceneEffects, reducedMotion: motionPreference.matches, depthLayers, depthPanelCache: lightBackground ? optionalDepthPanels : null, backgroundRaster: lightBackground ? gameBackgroundRaster : null, viewport: { left: scroll.scrollLeft / pixelsPerUnit, right: (scroll.scrollLeft + scroll.clientWidth) / pixelsPerUnit, top: scroll.scrollTop / pixelsPerUnit, bottom: (scroll.scrollTop + scroll.clientHeight) / pixelsPerUnit } });
  if (game?.ravi && game.players) {
    const width = raviSecondView.clientWidth, height = raviSecondView.clientHeight;
    const raster = viewportRenderSize(width, height, pixelsPerUnit, screenDensity);
    if (raviSecondCanvas.width !== raster.width) raviSecondCanvas.width = raster.width;
    if (raviSecondCanvas.height !== raster.height) raviSecondCanvas.height = raster.height;
    const player = game.players[1];
    const top = Math.max(0, Math.min(worldDisplayHeight - height, (player.y + player.h / 2) * pixelsPerUnit - height * .6));
    const left = raviSecondCamera;
    const center = Math.max(0, (width - worldDisplayWidth) / 2);
    raviSecondContext.setTransform(1, 0, 0, 1, 0, 0);
    raviSecondContext.clearRect(0, 0, raster.width, raster.height);
    raviSecondContext.setTransform(raster.scale, 0, 0, raster.scale, (center - left) * raster.density, -top * raster.density);
    drawWorld(raviSecondContext, activeLevel(), {
      game, time: game.time, effects: sceneEffects, reducedMotion: motionPreference.matches, depthLayers,
      viewport: { left: left / pixelsPerUnit, right: (left + width) / pixelsPerUnit, top: top / pixelsPerUnit, bottom: (top + height) / pixelsPerUnit }
    });
  }
  if (renderProbe) renderProbeCost = { logicMs: probeDrawStarted - probeStarted, drawMs: performance.now() - probeDrawStarted };
  requestAnimationFrame(animate);
}
for (const image of $$('img[data-asset]')) image.src = assetURL(image.dataset.asset);

function prepareStartBackground() {
  const background = $('.start-background');
  const canvas = document.createElement('canvas');
  const outlinePeriod = 48;
  canvas.width = canvas.height = outlinePeriod * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.strokeStyle = '#9da7b0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(2.5, 2.5, outlinePeriod - 5, outlinePeriod - 5, 8);
  ctx.stroke();
  background.style.setProperty('--start-outline-period', `${outlinePeriod}px`);
  background.style.setProperty('--start-outline-image', `url("${canvas.toDataURL()}")`);

  const blockCell = 104;
  const blockPeriod = blockCell * 2;
  canvas.width = canvas.height = blockPeriod * 2;
  ctx.scale(2, 2);
  drawTile(ctx, 1, 16, 16, 72);
  drawTile(ctx, 2, blockCell + 16, 16, 72);
  drawTile(ctx, 2, 16, blockCell + 16, 72);
  drawTile(ctx, 1, blockCell + 16, blockCell + 16, 72);
  background.style.setProperty('--start-block-period', `${blockPeriod}px`);
  background.style.setProperty('--start-block-image', `url("${canvas.toDataURL()}")`);
}

function prepareStartPictures() {
  for (const picture of $$('#start-screen [data-background-asset]')) {
    picture.style.backgroundImage = `url("${assetURL(picture.dataset.backgroundAsset)}")`;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 280;
  for (const [mode, previewLevel] of [
    ['regular', campaignLevel(0)],
    ['together', togetherLevel()],
    ['builder', level]
  ]) {
    preview(canvas, previewLevel, { focusStart: true });
    $(`[data-home="${mode}"] .start-picture`).style.backgroundImage = `url("${canvas.toDataURL('image/webp')}")`;
  }

  canvas.width = 800;
  canvas.height = 440;
  drawMiniPreview(canvas.getContext('2d'), canvas.width, canvas.height);
  $('[data-home="minis"] .start-picture').style.backgroundImage = `url("${canvas.toDataURL('image/webp')}")`;
}

async function startIllustratedGame() {
  $('#loading-retry').hidden = true;
  $('#loading-status').textContent = 'Je avontuur wordt klaargezet…';
  try {
    await Promise.all([loadLook(), loadCrazyBackgrounds(), loadCharacterArt(), loadCharacterCallbacks(), raviPage ? null : startCollectionSync()]);
    renderResolution = 2;
    for (const name of Object.keys(CHARACTER_PROFILES)) characterPortraits[name] = assetURL(CHARACTER_PROFILES[name].portrait);
    for (const button of $$('[data-character]')) button.querySelector('img').src = characterPortraits[button.dataset.character];
    document.body.classList.add('illustrated-look');
    makePalette(); updateUI();
    for (const canvas of $$('[data-preview]')) preview(canvas, exampleLevel(canvas.dataset.preview));
    prepareStartBackground();
    prepareStartPictures();
    preview($('#featured-preview'), campaignLevel(0));
    preview($('#crazy-preview'), crazyLevel(0), { focusStart: true });
    for (const image of $$('[data-campaign-preview]')) preview(image, campaignLevel(Number(image.dataset.campaignPreview)), { focusStart: true });
    for (const image of $$('[data-crazy-preview]')) preview(image, crazyLevel(Number(image.dataset.crazyPreview)), { focusStart: true });
    // Reveal only after the first complete frame uses the prepared artwork.
    requestAnimationFrame(timestamp => {
      animate(timestamp);
      $('#world-shell').style.removeProperty('visibility');
      $('#world-shell').inert = false;
      $('#loading-screen').hidden = true;
      if (raviPage) raviMap.open();
      else openHome();
      if (storageProblem && !raviPage) toast('De vorige sessie kon niet worden geladen. Je kunt een gedownload levelbestand openen.');
    });
  } catch (error) {
    $('#loading-status').textContent = error.name === 'ImageLoadError' ? 'Niet alle afbeeldingen konden worden geladen. Bekijk de meldingen hieronder.' : `${error.message}. Verbeter het genoemde bestand en kies Opnieuw proberen.`;
    $('#loading-retry').hidden = false;
  }
}
$('#loading-retry').addEventListener('click', () => location.reload());
startIllustratedGame();
