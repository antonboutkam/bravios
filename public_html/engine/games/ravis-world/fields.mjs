import { TILE, blankLevel, seedTerrainLevel } from '../../engine.mjs?v=ravis-world-1';

export const RAVI_FIELDS = [
  { id: 1, name: 'Ballenpad', icon: '🟢', x: 15, y: 73, hint: 'Pak een punt op een groene bal en ga naar de vlag. De eerste twee ballen blijven groen. Rode ballen kosten leven.' },
  { id: 2, name: 'Draaitoren omhoog', icon: '🔺', x: 30, y: 34, hint: 'Klim naar de vlag. Spring over lage armen, buk onder hoge armen. Land bovenop een arm om mee te draaien.' },
  { id: 4, name: 'Muntenduik', icon: '🪙', x: 51, y: 59, hint: 'Spring van de klif en pak in één minuut zoveel mogelijk munten. Ga op een buis staan en druk omlaag voor een nieuwe duik.' },
  { id: 5, name: 'Draaitoren omlaag', icon: '🔻', x: 70, y: 26, hint: 'Daal af naar de vlag. Lees de draaiarmen: spring, buk of land op een arm om mee te draaien.' },
  { id: 6, name: 'Laserspookhuis', icon: '👻', x: 85, y: 66, hint: 'Bereik de vlag. Zoek dekking onder de stenen platforms als een laser voorbijkomt.' }
];

export function raviScoreUnit(id) {
  return ({ 2: 'blokken omhoog', 4: 'munten', 5: 'blokken omlaag', 6: 'blokken afgelegd' })[id] || 'punten';
}

const put = (level, x, y, count, tile) => level.tiles[y].fill(tile, x, x + count);
function arena(width, height, theme, start, finish) {
  const level = blankLevel(width, height);
  level.theme = theme;
  level.tiles[height - 3].fill(0);
  level.tiles[start[1]][start[0]] = 10;
  level.tiles[finish[1]][finish[0]] = 11;
  return level;
}

function ballField() {
  const level = arena(25, 17, 'grass', [1, 14], [22, 14]);
  const size = 30;
  const pads = [4, 7, 10, 13, 16, 19].map((column, index) => ({
    x: column * TILE + (TILE - size) / 2,
    y: 15 * TILE - size,
    w: size,
    h: size,
    phase: index < 2 ? null : index - 1,
    oneWay: true
  }));
  return { level, pads };
}

function towerField(down) {
  const height = 46;
  const level = arena(17, height, 'castle', down ? [1, 4] : [12, 43], down ? [13, 43] : [3, 4]);
  const poles = [];
  put(level, 0, 5, 8, 65);
  if (down) put(level, 0, 43, 10, 65);
  for (let tier = 0; tier < 12; tier++) {
    const row = 8 + tier * 3;
    const left = tier % 2 === 1, edge = left ? 7 : 10;
    put(level, left ? 0 : edge, row, left ? edge + 1 : 17 - edge, 65);
    poles.push({ x: (edge + .5) * TILE, y: row * TILE, phase: tier * 1.85, direction: (left ? -1 : 1) * (down ? -1 : 1) });
  }
  return { level, poles, down };
}

function coinField() {
  const level = arena(28, 38, 'sunset', [3, 5], [0, 0]);
  put(level, 0, 6, 8, 65);
  put(level, 22, 6, 6, 65);
  for (const [entrance, exit] of [[3, 2], [13, 6], [24, 25]]) {
    level.tiles[35][entrance] = 32;
    level.tiles[5][exit] = 33;
  }
  for (let row = 5; row <= 34; row++) {
    for (let lane = 0; lane < 5; lane++) {
      const x = 2 + lane * 5 + Math.round(2 * Math.sin(row * .49 + lane * 1.7));
      if (!level.tiles[row][x]) level.tiles[row][x] = 4;
      if (row % 3 === 0 && x + 1 < level.width && !level.tiles[row][x + 1]) level.tiles[row][x + 1] = 4;
    }
  }
  return { level, seconds: 60 };
}

function laserField() {
  const level = arena(55, 18, 'haunted', [1, 15], [52, 15]);
  const emitters = [];
  for (let section = 0; section < 5; section++) {
    const x = 4 + section * 9;
    for (const shelter of [x, x + 5]) put(level, shelter, 13, 3, 65);
    emitters.push({ left: x * TILE, right: (x + 9) * TILE, y: (7 + section % 2) * TILE, phase: section * .94 });
  }
  return { level, emitters };
}

export function raviArena(id) {
  const field = RAVI_FIELDS.find(entry => entry.id === id);
  if (!field) throw new Error('Onbekend veld in Ravi’s wereld.');
  const data = id === 1 ? ballField() : id === 2 || id === 5 ? towerField(id === 5) : id === 4 ? coinField() : laserField();
  data.level.name = field.name;
  data.level = seedTerrainLevel(data.level, () => .42);
  return data;
}
