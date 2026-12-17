import { model3DAssets } from './games/platformer3d/assets.mjs';
import { ENEMY_CATALOG } from './enemies/catalog.mjs';
import { structureAssets } from './structures/runtime.mjs';
import { enemyAssets } from './enemies/runtime.mjs';
import { CHARACTER_PROFILES } from './characters/roster.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { extname } from 'node:path';
import { collectModules, bundleModules } from './build/module-graph.mjs';
import { CHARACTER_SHEETS } from './character-maker.mjs';
import { LOOK_SHEETS } from './look.mjs';
import { TERRAIN_SHEETS } from './terrain.mjs';
import { CRAZY_BACKGROUND_ASSET } from './art.mjs';
import { START_ART_ASSETS } from './start-art.mjs';
import { audioAssets } from './audio.mjs';

const root = new URL('../', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');
const [html, css, favicon] = await Promise.all(['index.html','engine/styles.css','assets/scenery/ui/favicon.svg'].map(read));
const modules=await collectModules(new URL('./', import.meta.url));
const assetPaths = ['engine/games/platformer3d/vendor/HavokPhysics.wasm',...model3DAssets(Object.values(CHARACTER_PROFILES),ENEMY_CATALOG),...structureAssets(),...enemyAssets(),'assets/backgrounds/worlds/wonderland/world-inspiration.png', 'assets/backgrounds/worlds/adventure/adventure-map.png', ...Object.values(CHARACTER_SHEETS), CRAZY_BACKGROUND_ASSET, ...Object.values(CHARACTER_PROFILES).map(profile => profile.portrait), 'assets/scenery/ui/logo.png', 'assets/scenery/ui/logo-transparent.png', ...START_ART_ASSETS, ...Object.values(LOOK_SHEETS), ...Object.values(TERRAIN_SHEETS)];
assetPaths.push(...audioAssets);
const assetTypes = { '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const assets = Object.fromEntries(await Promise.all([...new Set(assetPaths)].map(async name => [name, `data:${assetTypes[extname(name)] || 'image/png'};base64,${(await readFile(new URL(name, root))).toString('base64')}`])));
const script = `globalThis.braviosOffline = true;\nglobalThis.braviosAssets = ${JSON.stringify(assets)};\n` + bundleModules(modules);
new Script(script, { filename: 'speel.html' });
const offline = html
  .replace(/<link rel="icon" href="assets\/scenery\/ui\/favicon.svg"><link rel="stylesheet" href="engine\/styles.css(?:\?[^\"]*)?">/, () => `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}"><style>${css}</style>`)
  .replace(/<script type="module" src="engine\/(?:app|bootstrap).mjs(?:\?[^\"]*)?"><\/script>/, '')
  .replace(/(<img\b[^>]*?)\s+src="(?:gameplay|assets)\/[^\"]+"/g, '$1')
  .replace('href="./"', 'href="speel.html"')
  .replace('</body>', () => `<script type="module">${script.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
await writeFile(new URL('speel.html', root), offline);
console.log('speel.html is klaar. Open dit bestand direct in je browser.');
