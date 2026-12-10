// Canvas typography only: all art, UI and colours are produced here, without assets.
import { VIEW, MAP, CELL, PANEL, LOG, FONT, CREDITS, PALETTE as C, REGIONS, QUESTS, GEAR, GEAR_ORDER, ITEMS, MONSTERS, PLAYER } from './config.js';
import { regionOf, tileAt, living, distance, vision, options } from './world.js';
const terrain = {
  '"': ['"', '#7baf77'], 't': ['t', '#579974'], ';': [';', '#bca78e'],
  '#': ['#', '#454a59'], '.': ['.', '#697369'], '~': ['~', '#529dc6'], '=': ['=', '#c6aa75'], ',': [',', '#89b5c0'],
  '^': ['^', '#fd8c7d'], '_': ['_', '#a1dce8'], ':': [':', '#72abc4'], '&': ['&', '#ffc66e'], 'A': ['A', '#ffd166'], '!': ['!', '#ffd166'], '<': ['<', '#98e9af'], '>': ['>', '#98e9af'],
};
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function text(str, x, y, color = C.text, size = 14) {
    ctx.font = `${size}px ${FONT}`; ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function box(x, y, w, h) {
    ctx.fillStyle = C.panel; ctx.fillRect(x, y, w, h); ctx.strokeStyle = C.frame; ctx.strokeRect(x, y, w, h);
  }
  function wrap(str, width = 39) {
    const lines = []; let line = '';
    for (const word of str.split(' ')) {
      if ((line + ' ' + word).trim().length > width && line) { lines.push(line); line = ''; }
      line += (line ? ' ' : '') + word;
    }
    if (line) lines.push(line); return lines;
  }
  function draw(s, screen = 'play') {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio), h = Math.round(window.innerHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.backdrop; ctx.fillRect(0, 0, w, h);
    const scale = Math.min(w / VIEW.width, h / VIEW.height);
    ctx.setTransform(scale, 0, 0, scale, (w - VIEW.width * scale) / 2, (h - VIEW.height * scale) / 2);
    ctx.textBaseline = 'top';
    box(8, 8, 876, 596);
    const r = regionOf(s), sight = vision(s);
    for (let y = 0; y < MAP.rows; y++) for (let x = 0; x < MAP.cols; x++) {
      const d = distance(s, { x, y });
      if (d > sight) { text(' ', CELL.x + x * CELL.w, CELL.y + y * CELL.h); continue; }
      const t = tileAt(r, x, y), [glyph, color] = terrain[t] || terrain['.'];
      const px = CELL.x + x * CELL.w, py = CELL.y + y * CELL.h;
      if (s.lit && d <= 3) { ctx.fillStyle = C.light; ctx.fillRect(px - 1, py, CELL.w, CELL.h); }
      const changedColor = r.changed && x === 30 && y >= 9 ? C.warn : r.changed && y === 8 && x >= 28 && x <= 33 ? C.good : color;
      text(glyph, px, py, changedColor, 18);
    }
    function entity(obj, glyph, color) {
      if (distance(s, obj) <= sight) text(glyph, CELL.x + obj.x * CELL.w, CELL.y + obj.y * CELL.h, color, 18);
    }
    for (const it of r.items) if (!it.taken) entity(it, ITEMS[it.kind].glyph, ITEMS[it.kind].color);
    for (const m of living(r)) entity(m, MONSTERS[m.kind].glyph, MONSTERS[m.kind].color);
    ctx.fillStyle = C.playerBg; ctx.fillRect(CELL.x + s.x * CELL.w - 1, CELL.y + s.y * CELL.h, CELL.w, CELL.h);
    entity(s, '@', C.player);
    box(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    let py = 26;
    const row = (str, color = C.text) => { text(str, PANEL.x + 12, py, color); py += PANEL.line; };
    const para = (str, color = C.text) => { for (const l of wrap(str)) row(l, color); };
    row('WHEN THE MOUNTAIN CALLS', C.accent);
    row(`SEED ${s.seed}  |  TURN ${s.turns}`, C.muted);
    para(`${s.region + 1}/9  ${REGIONS[s.region].name}`, C.info);
    row(`${s.returning ? '<<< RETURN TO THE ENTRANCE' : '>>> ASCEND THE PASS'}`, s.returning ? C.warn : C.good);
    row(`HP ${s.hp}/${PLAYER.hp}  [${'|'.repeat(s.hp)}${'.'.repeat(PLAYER.hp - s.hp)}]`, s.hp <= 6 ? C.bad : C.good);
    py += 8; row('ONE CALL / ONE QUEST', C.accent); para(QUESTS[s.quest].name);
    row(s.returning ? 'FULFILLED - escape alive!' : 'TRUTH ON THE SIGNPOST:', s.returning ? C.good : C.muted);
    para(QUESTS[s.quest].clue, C.info);
    py += 8; row('EQUIPMENT / CACHE LOCATIONS', C.accent);
    for (const key of GEAR_ORDER) row(`${s.gear[key] ? '[x]' : '[ ]'} ${GEAR[key].name} (${GEAR[key].region + 1})`, s.gear[key] ? C.good : C.muted);
    row(`Lamp ${s.lit ? 'ON' : 'off'} | oil ${s.oil} | fear radius 3`, C.muted);
    py += 8; row('TRAIL SUPPLIES', C.accent);
    row(`o Pebble ${s.bag.pebble}   + Herb ${s.bag.herb}`);
    row(`* Bait   ${s.bag.bait}   $ Gold ${s.bag.gold}`);
    py += 8;
    if (s.returning) para('CHANGED PASS: rockfall at x30; bypass via upper trail. River flooded. Blizzard in region 6.', C.warn);
    else para('Seek & caches on side trails. Rope gates ^ cliffs. Crampons stop ice slides. Lantern lights dark cave.', C.muted);
    py += 8; row('ARROWS / WASD  move / bump', C.text); row('1-4 choose | E travel / altar'); row('B bell | H eat herb | L lantern'); row('. / Space wait | ? help | R retry');
    box(LOG.x, LOG.y, LOG.w, LOG.h);
    text('! clue  & cache  A altar  o pebble  + herb  * bait  $ gold  ^ gap  _ ice', LOG.x + 12, LOG.y - 15, C.muted, 12);
    const opts = options(s);
    if (opts.length) {
      text(`ENCOUNTER: ${MONSTERS[s.encounter.kind].name.toUpperCase()}  [${s.encounter.hp} HP]`, LOG.x + 12, LOG.y + 8, C.accent, 16);
      opts.forEach((o, i) => text(o, LOG.x + 12, LOG.y + 32 + i * 20, C.text, 15));
      const last = s.log.at(-1); if (last) text(last.text.slice(0, 88), LOG.x + 12, LOG.y + 146, C[last.tone] || C.info, 14);
    } else {
      const lines = s.log.flatMap(l => wrap(l.text, 89).map(t => ({ text: t, tone: l.tone }))).slice(-7);
      lines.forEach((l, i) => text(l.text, LOG.x + 12, LOG.y + 10 + i * 21, C[l.tone] || C.text, 15));
    }
    if (screen === 'title' || screen === 'help' || s.outcome) {
      ctx.fillStyle = 'rgba(6,10,17,0.95)'; ctx.fillRect(60, 70, 1160, 660);
      const title = s.outcome ? (s.outcome === 'won' ? 'THE MOUNTAIN LETS YOU GO' : 'THE MOUNTAIN KEEPS YOU') : 'WHEN THE MOUNTAIN CALLS';
      text(title, 100, 100, C.accent, 32);
      if (s.outcome) {
        text(s.outcome === 'won' ? 'VICTORY / A call answered. A life brought home.' : 'RUN ENDED / No resurrection on the pass.', 100, 166, s.outcome === 'won' ? C.good : C.bad, 21);
        wrap(`Cause: ${s.cause}`, 85).forEach((l, i) => text(l, 100, 216 + i * 26, C.text, 19));
        text(`Seed ${s.seed}    Turns ${s.turns}    Furthest region ${s.furthest}/9`, 100, 300, C.info, 21);
        text(`Reached: ${REGIONS[s.furthest - 1].name}`, 100, 342, C.info, 21);
        text(QUESTS[s.quest].name + (s.returning ? ' [fulfilled]' : ' [unfinished]'), 100, 390, C.text, 19);
        text('ENTER / R: retry same seed     N: new mountain', 100, 492, C.good, 20);
      } else {
        const art = ['                       /\\       /\\', '             /\\       /  \\_/\\_/  \\', '     /\\    /  \\_____/       /       \\', '____/  \\__/       @ . . . /           \\____'];
        art.forEach((l, i) => text(l, 120, 156 + i * 25, i === 3 ? C.good : C.dim, 21));
        const lines = [
          'A seeded ASCII expedition. Nine regions, one truthful clue, one call.',
          'Go east. Find equipment in & caches. Fulfil the call. Come back alive.',
          'The return is not the same mountain: rockfall, flood, blizzard.',
          'Arrows / WASD: move. Bump a creature to strike; numbers choose alternatives.',
          'E: cross < > / use altar. H: heal. B: bell. L: light. Space: wait.',
          'Wolves fear light; trolls sleep. Herbs are medicine OR a peaceful passage.',
          '^ needs rope. Ice slides without crampons. Caves go dark without a lamp.',
          'ENTER: walk into the pass.   ? closes help.   N: start a new seed.',
        ];
        lines.forEach((l, i) => text(l, 100, 300 + i * 30, i === 7 ? C.good : C.text, 17));
      }
      CREDITS.forEach((l, i) => text(l, 100, 652 + i * 22, C.muted, 13));
    }
  }
  return { draw };
}
