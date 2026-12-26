// Controls touch only what they name: tab randomize scope, History panel, undo after reopening, Flow labels, Glyphs fonts and grids, Burst's response curve.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch, open } from './helpers.mjs';

needBuild();
let srv, br, ctx, page;
before(async () => { srv = await serve(); br = await launch(); ctx = await br.newContext({ viewport: { width: 1470, height: 900 } }); page = await open(ctx, srv.origin); });
after(async () => { await br.close(); await srv.close(); });

const PREFIX = { score: 'sv', burst: 'bx', contours: 'ct', flow: 'fl', diagram: 'dg', aurora: 'au', city: 'cy', chart: 'ch', formula: 'fm' };
const preset = k => page.evaluate(k => { __T.presetApply(k); __T.sync(); __T.req(); }, k);
/* open a section of the settings by its id, or the section that holds a row */
const go = async id => { await page.evaluate(id => UWWS.go(id, true), id); await page.waitForTimeout(80); };
const goRow = async row => { await page.evaluate(row => { UWWS.go(UWWS.rowsOf[row].s, true); const r = document.querySelector(`.crow[data-row="${row}"]`); if (r.classList.contains('wsFold') && !r.classList.contains('open')) r.querySelector('.crHead').click(); }, row); await page.waitForTimeout(80); };
/* small render of a starting point with changes, as a data URL (offscreen, no live state touched) */
const shot = (k, ch = {}) => page.evaluate(([k, ch]) => { const T = __T, S0 = T.S, G0 = T.G; try { const A = T.presetApply(k, JSON.parse(JSON.stringify(S0))); Object.assign(A, { kind: T.PRESETS[k].kind || 'glyphs', seed: 'demo', rver: T.RVER }, ch); T.S = A; const c = document.createElement('canvas'); c.width = 400; c.height = 300; T.G = T.compute(400, 300, 0); T.draw(c.getContext('2d'), 400, 300, 1); return c.toDataURL(); } finally { T.S = S0; T.G = G0; } }, [k, ch]);

test('Randomize changes only what its section shows, in one step', async () => {
  const first = await page.evaluate(() => { const o = {}; for (const [k, v] of Object.entries(__T.PRESETS)) o[v.kind || 'glyphs'] ??= k; return o; });
  assert.equal(Object.keys(first).length, 10, 'ten mediums');
  for (const kind in first) {
    await preset(first[kind]); await page.waitForTimeout(400);
    const names = await page.evaluate(() => [...UWWS.secs().map(s => s[0]), 'colour', 'effects']);
    for (const name of names) {
      await preset(first[kind]); await page.evaluate(() => __T.record()); await go(name);
      const n0 = await page.evaluate(() => __T.hist.length), own = new Set();
      /* up to four presses: a single roll may land on the value it had */
      let presses = 0;
      while (presses < 4 && !own.size) {
        presses++;
        const [ch, keys] = await page.evaluate(n => { const a = JSON.parse(JSON.stringify(__T.S)), keys = n === 'colour' || n === 'effects' ? null : UWWS.keysOf(__T.S.kind, n); document.querySelector('.wsRand').click(); const z = __T.S; return [Object.keys(z).filter(k => k !== 'preset' && k !== 'rver' && JSON.stringify(a[k]) !== JSON.stringify(z[k])), keys]; }, name);
        const foreign = ch.filter(k => Object.entries(PREFIX).some(([kd, p]) => kd !== kind && !(kd === 'chart' && kind === 'diagram') && k.startsWith(p) && /[A-Z]/.test(k[p.length] || '')));
        assert.deepEqual(foreign, [], `${kind} ${name} left other mediums alone`);
        if (keys) assert.deepEqual(ch.filter(k => !keys.includes(k)), [], `${kind} ${name} left the other sections alone`);
        ch.forEach(k => own.add(k));
      }
      assert.ok(own.size, `${kind} ${name} changes something`);
      const n1 = await page.evaluate(() => __T.hist.length);
      assert.ok(n1 - n0 <= presses, `${kind} ${name}: ${n1 - n0} steps for ${presses} presses`);
    }
  }
  assert.deepEqual(page.errors, []);
});

test('Every setting of every medium is in exactly one section, and every section shows something', async () => {
  const bad = await page.evaluate(async () => { const out = [], first = {}; for (const [k, v] of Object.entries(__T.PRESETS)) first[v.kind || 'glyphs'] ??= k;
    for (const kind in first) { __T.presetApply(first[kind]); __T.sync(); __T.req(); await new Promise(r => setTimeout(r, 300));
      for (const s of UWWS.secs()) { UWWS.go(s[0], true); await new Promise(r => setTimeout(r, 60)); const v = [...document.querySelectorAll('.crow, .wsSec .grp')].filter(e => e.offsetParent && e.getBoundingClientRect().height > 20); if (!v.length) out.push(`${kind} ${s[0]} is empty`); }
      const seen = {}; document.querySelectorAll('.crow[data-row]').forEach(r => { seen[r.dataset.row] = (seen[r.dataset.row] || 0) + 1; }); for (const r in seen) if (seen[r] > 1) out.push(`${r} appears ${seen[r]} times`); }
    return [...new Set(out)]; });
  assert.deepEqual(bad, []);
});

test('Choosing a medium: Cancel brings the piece back, Use this keeps the new one', async () => {
  await preset('babel'); await page.evaluate(() => __T.record()); await page.waitForTimeout(300);
  const was = await page.evaluate(() => JSON.stringify([__T.S.kind, __T.S.seed, __T.S.palette, __T.hist.length]));
  const see = async k => { await page.evaluate(() => UWWS.pickStart()); await page.waitForTimeout(200); await page.evaluate(k => document.querySelector(`#kindk [data-k=${k}]`).click(), k); await page.waitForTimeout(400); assert.equal(await page.evaluate(() => __T.S.kind), k, 'previews live'); };
  await see('city'); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => JSON.stringify([__T.S.kind, __T.S.seed, __T.S.palette, __T.hist.length])), was);
  await see('score'); await page.evaluate(() => document.querySelector('.wsUse').click()); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => __T.S.kind), 'score');
});

test('History opens where you are looking, takes focus and gives it back', async () => {
  await preset('city0'); await page.waitForTimeout(400); await go('build');
  await page.evaluate(() => { document.querySelector('.bench .panels').scrollTop = 600; });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /history/i.test(e.getAttribute('aria-label') || '')); b.click(); });
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => { const h = document.querySelector('.hp'), q = h.getBoundingClientRect(), i = document.querySelector('.insp').getBoundingClientRect(); return { hidden: h.hidden, top: q.top - i.top, h: q.height - i.height, focus: h.contains(document.activeElement), says: h.querySelector('.hpSub').textContent }; });
  assert.equal(r.hidden, false); assert.ok(Math.abs(r.top) < 2 && Math.abs(r.h) < 2, JSON.stringify(r)); assert.ok(r.focus);
  assert.match(r.says, /300/, 'says how much is kept');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.querySelector('.hp').hidden), true);
});

test('Redo survives closing the app after an undo', async () => {
  const c = await br.newContext({ viewport: { width: 1470, height: 900 } });
  try {
    let p = await open(c, srv.origin, 'index.html', { query: '?nosplash' });
    for (const k of ['flow3', 'city0']) { await p.evaluate(k => document.querySelector(`#presets .chip[data-k="${k}"]`).click(), k); await p.waitForTimeout(900); }
    await p.evaluate(() => document.getElementById('back').click()); await p.waitForTimeout(1200); await p.close();
    p = await open(c, srv.origin, 'index.html', { query: '?nosplash' });
    await p.waitForTimeout(1500);
    assert.equal(await p.evaluate(() => document.getElementById('fwd').disabled), false);
    await p.evaluate(() => document.getElementById('fwd').click()); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => document.body.dataset.kind), 'city');
  } finally { await c.close(); }
});

test('Flow labels do not depend on the grid, and older pieces keep their look', async () => {
  const off = await shot('flow3');
  assert.equal(await shot('flow3', { marks: 'numbers' }), off, 'a piece from before (no density) shows labels only with its grid');
  const lab = await shot('flow3', { marks: 'numbers', flAnnD: .16 });
  assert.notEqual(lab, off); assert.notEqual(await shot('flow3', { marks: 'numbers', flAnnD: .8 }), lab);
  assert.equal(await shot('flow3', { marks: 'numbers', flAnnD: .16, cell: 40 }), await shot('flow3', { marks: 'numbers', flAnnD: .16, cell: 20 }), 'grid size does nothing without a grid');
});

test('Glyphs grids: Radial, Irregular and Bend change the picture; the plain grid is untouched', async () => {
  const base = await shot('babel'), seen = new Set([base]);
  for (const ch of [{ gGrid: 'radial' }, { gGrid: 'radial', gDir: 'out' }, { gGrid: 'irregular' }, { gBend: .6 }]) { const u = await shot('babel', ch); assert.ok(!seen.has(u), JSON.stringify(ch)); seen.add(u); assert.equal(await shot('babel', ch), u, 'same seed, same picture'); }
  assert.equal(await shot('babel', { gBend: 0, gGrid: 'regular' }), base);
});

test('Glyphs fonts: Individual keeps each script\'s font, and Unified comes back unchanged', async () => {
  await preset('babel'); await page.waitForTimeout(900);
  const pic = () => page.evaluate(() => { __T.G = __T.compute(400, 300, 0); const c = document.createElement('canvas'); c.width = 400; c.height = 300; __T.draw(c.getContext('2d'), 400, 300, 1); return c.toDataURL(); });
  await page.evaluate(() => { __T.S.seed = 'demo'; __T.S.scripts = ['latin', 'greek']; __T.sync(); __T.req(); }); await page.waitForTimeout(300);
  const one = await pic(), press = n => page.evaluate(n => [...document.querySelectorAll('.glFSeg .chip')].find(b => b.textContent === n).click(), n);
  await press('One per alphabet'); await page.waitForTimeout(500);
  const opts = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.glFRow select')].map(s => [s.dataset.script, [...s.options].map(o => o.value)])));
  assert.deepEqual(Object.keys(opts), ['latin', 'greek']); assert.ok(opts.latin.includes('gothic')); assert.ok(!opts.greek.includes('gothic'), 'only fonts that can write the script are offered');
  await page.evaluate(() => { const s = document.querySelector('.glFRow select[data-script=latin]'); s.value = 'gothic'; s.dispatchEvent(new Event('change')); });
  await page.waitForTimeout(2500); assert.notEqual(await pic(), one);
  await press('One font'); await page.waitForTimeout(2000); assert.equal(await pic(), one);
  await press('One per alphabet'); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => document.querySelector('.glFRow select[data-script=latin]').value), 'gothic', 'the assignment is remembered');
});

test('Burst response curve: the handle follows from where you hold it, one step per drag, Escape puts it back', async () => {
  await preset('bx0'); await page.waitForTimeout(500); await goRow('bdist'); await page.waitForTimeout(1200);
  const at = await page.evaluate(() => { const e = document.querySelector('.bxResp'), i = document.querySelector('.bench .panels'); i.scrollTop += e.getBoundingClientRect().top - i.getBoundingClientRect().top - 60; const q = document.querySelector('.bxRespH').getBoundingClientRect(); return [q.x + 32, q.y + 28]; });
  const v = () => page.evaluate(() => __T.S.bxResp && __T.S.bxResp.p[0]), n0 = await page.evaluate(() => __T.hist.length);
  await page.mouse.move(...at); await page.mouse.down(); const seq = [.33];
  for (let i = 1; i <= 24; i++) { await page.mouse.move(at[0] + i * 4, at[1]); const x = await v(); if (x != null) seq.push(x); }
  await page.mouse.up(); await page.waitForTimeout(700);
  for (let i = 1; i < seq.length; i++) assert.ok(seq[i] >= seq[i - 1] && seq[i] - seq[i - 1] < .05, 'moves smoothly: ' + seq.join(' '));
  assert.equal(await page.evaluate(() => __T.hist.length) - n0, 1);
  const held = await v(); const q = await page.evaluate(() => { const r = document.querySelector('.bxRespH').getBoundingClientRect(); return [r.x + 22, r.y + 22]; });
  await page.mouse.move(...q); await page.mouse.down(); await page.mouse.move(q[0] - 60, q[1] - 40, { steps: 4 }); await page.keyboard.press('Escape'); await page.mouse.up();
  assert.equal(await v(), held);
  assert.equal(await page.evaluate(() => !!(window.UW_SCRUB || window.UW_DRAFT)), false);
});

test('A one-colour palette draws in every medium', async () => {
  const bad = await page.evaluate(() => { const P = __T.PAL || PAL, S0 = __T.S, G0 = __T.G, out = []; P.zzone = { n: 'One', bg: '#101010', s: ['#ff5533'], a: '#ff5533', custom: true };
    for (const k of Object.keys(__T.PRESETS)) try { const A = __T.presetApply(k, JSON.parse(JSON.stringify(S0))); A.kind = __T.PRESETS[k].kind || 'glyphs'; A.palette = A.pwBase = 'zzone'; __T.S = A; const x = document.createElement('canvas').getContext('2d'); __T.G = __T.compute(200, 150, 0); __T.draw(x, 200, 150, 1); } catch (e) { out.push(k + ': ' + e.message); } finally { __T.S = S0; __T.G = G0; } delete P.zzone; return out; });
  assert.deepEqual(bad, []);
});

/* v124 (Rin 12-21): a setting only touches what it names. */
test('Chart: a colour field that is off, or in bands, lends nothing to the markers', async () => {
  for (const chDot of ['dot', 'tone']) for (const [chField, same] of [['none', true], ['bands', true], ['clouds', false]]) {
    const a = await shot('chart1', { chField, chDot, sparsity: .8 }), b = await shot('chart1', { chField, chDot, sparsity: .2 });
    (same ? assert.equal : assert.notEqual)(a, b, `${chField} / ${chDot}: Field amount ${same ? 'must do nothing' : 'must work'}`);
  }
  assert.equal(await shot('chart1', { chField: 'none', chRel: 'cycle', chTrend: 'up' }), await shot('chart1', { chField: 'none', chRel: 'cycle', chTrend: 'down' }), 'Trend belongs to a trend');
});

test('Accents come from the starting point, not from the piece before', async () => {
  const got = await page.evaluate(() => Object.keys(__T.PRESETS).filter(k => ['score', 'aurora', 'chart', 'city', 'contours', 'diagram', 'flow'].includes(__T.PRESETS[k].kind)).filter(k => { const A = __T.presetApply(k, { ...JSON.parse(JSON.stringify(__T.S)), sparks: 1 }); return A.sparks === 1; }));
  assert.deepEqual(got, []);
});

test('Glyphs: Empty space is the share of the form that is blank, whatever the arrangement', async () => {
  const blank = (k, ch) => page.evaluate(([k, ch]) => { const T = __T, S0 = T.S; try { const A = T.presetApply(k, JSON.parse(JSON.stringify(S0))); Object.assign(A, { kind: 'glyphs', seed: 'demo', rver: T.RVER, contours: 0, gBig: 0 }, ch); T.S = A; const g = T.compute(800, 600, 0); let a = 0, b = 0; g.C.forEach((c, i) => { if (g.MM[i] > .5) { a++; if (!c) b++; } }); return b / a; } finally { T.S = S0; } }, [k, ch]);
  for (const k of ['babel', 'sigil', 'bloom']) for (const field of ['flow', 'cells', 'rings', 'strata']) for (const sparsity of [.2, .6]) {
    const v = await blank(k, { field, sparsity, gShare: 'keep' }); assert.ok(Math.abs(v - sparsity) < .02, `${k} ${field}: asked ${sparsity}, got ${v}`);
  }
  const v = await blank('babel', { sparsity: .4, gShare: 'keep', gPut: [['gather', .3, .3, .3, .8], ['clear', .7, .7, .3, .8]] }); assert.ok(Math.abs(v - .4) < .02, `places keep the amount, got ${v}`);
});

test('Glyphs: spacing, large letters and places draw, and their defaults are the old picture', async () => {
  const base = await shot('babel'), seen = new Set([base]);
  assert.equal(await shot('babel', { gTrk: null, gLead: null, gBig: 0, gBigN: 9, gBigAt: 'heavy', gPut: [] }), base);
  for (const ch of [{ gTrk: 1.5 }, { gLead: 1.5 }, { gBig: .4 }, { gBig: .4, gBigN: 8 }, { gPut: [['large', .5, .5, .4, 1]] }, { gPut: [['clear', .5, .5, .4, 1]] }]) { const u = await shot('babel', ch); assert.ok(!seen.has(u), JSON.stringify(ch)); seen.add(u); }
  assert.equal(await shot('babel', { gGrid: 'radial', gBig: .5 }), await shot('babel', { gGrid: 'radial' }), 'large letters need rows');
});

/* objects held on the art: [starting point, changes, row, chips to add, id of the handles, key they write] */
for (const [name, k, ch, row, add, id, key] of [
  ['Aurora: a curtain', 'aur0', {}, 'kr_auCur', [], 'auCur', 'auCurP'],
  ['Aurora: a symbol', 'aur0', { auSym: ['planet'], auSymN: 2 }, 'kr_auSym', [], 'auSym', 'auSymP'],
  ['Flow: a source', 'flow3', {}, 'kr_flSrc', ['Push'], 'flSrc', 'flSrc'],
  ['Flow: the centre', 'flow3', {}, 'kr_flField', [], 'flCtr', 'flCtr'],
  ['City: a tower', 'city0', {}, 'kr_cyPut', ['Tower'], 'cyPut', 'cyPut'],
  ['City: the whole city', 'city0', { cyArr: 'cluster', cyNeg: .4 }, 'kr_cyArr', [], 'cyCtr', 'cyCtr'],
  ['Glyphs: a place', 'babel', {}, 'gput', ['Large'], 'gPut', 'gPut'],
]) test(`${name} moves on the art, one step per drag, and undo puts it back`, async () => {
  await page.evaluate(([k, ch]) => { const A = __T.presetApply(k, JSON.parse(JSON.stringify(__T.S))); Object.assign(A, { kind: __T.PRESETS[k].kind || 'glyphs', seed: 'demo', rver: __T.RVER }, ch); __T.S = A; __T.sync(); __T.req(); __T.record(); }, [k, ch]);
  await page.waitForTimeout(500); await goRow(row); await page.waitForTimeout(500);
  for (const t of add) { await page.evaluate(([row, t]) => [...document.querySelectorAll(`[data-row="${row}"] .oAdd .chip`)].find(x => x.textContent.includes(t)).click(), [row, t]); await page.waitForTimeout(600); }
  const h = await page.evaluate(id => { const r = document.querySelector(`[data-cm="${id}"] .uwsH`).getBoundingClientRect(), c = document.getElementById('cv').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: c.left + c.width * .55, ty: c.top + c.height * .6 }; }, id);
  const before = await page.evaluate(k => [__T.hist.length, JSON.stringify(__T.S[k])], key);
  await page.mouse.move(h.x, h.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(h.x + (h.tx - h.x) * i / 8, h.y + (h.ty - h.y) * i / 8); await page.waitForTimeout(20); } await page.mouse.up(); await page.waitForTimeout(800);
  const after = await page.evaluate(k => [__T.hist.length, JSON.stringify(__T.S[k])], key);
  assert.notEqual(after[1], before[1], 'it moved'); assert.equal(after[0] - before[0], 1, 'one step');
  await page.keyboard.press('Control+z'); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(k => JSON.stringify(__T.S[k]), key), before[1], 'undo');
  assert.deepEqual(page.errors, []);
});

test('Contours: the hidden land amount does nothing once the last source is gone', async () => {
  const k = await page.evaluate(() => Object.keys(__T.PRESETS).find(k => __T.PRESETS[k].kind === 'contours'));
  assert.equal(await shot(k, { ctSrc: [], ctBase: 0 }), await shot(k, { ctSrc: [], ctBase: 1 }));
});

test('Phone: every row in every medium opens with something in it', async () => {
  const c = await br.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true }), p = await open(c, srv.origin);
  const empty = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], first = {}; for (const [k, v] of Object.entries(__T.PRESETS)) first[v.kind || 'glyphs'] ??= k;
    for (const kind in first) { __T.presetApply(first[kind]); __T.S.kind = kind; __T.sync(); __T.req(); await wait(500);
      for (const [t] of UWWS.secs()) { UWWS.go(t, true); await wait(260);
        for (const r of document.querySelectorAll('.crow')) { if (!r.offsetWidth) continue; const h = r.querySelector('.crHead'), fold = r.classList.contains('wsFold'); if (fold && !r.classList.contains('open')) h.click(); await wait(fold ? 60 : 5); if (r.querySelector('.crBody').getBoundingClientRect().height < 20) out.push(`${kind}/${t}/${r.dataset.row}`); if (fold) h.click(); } } }
    return out; });
  await c.close(); assert.deepEqual(empty, []);
});

test('A place is set on a pad and a from-to on one line: one step per drag, Escape puts it back', async () => {
  const drag = async (sel, x0, y0, x1, y1, esc) => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.move(b.x + b.width * x0, b.y + b.height * y0); await page.mouse.down(); await page.mouse.move(b.x + b.width * x1, b.y + b.height * y1, { steps: 5 }); if (esc) await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(150); };
  const n = () => page.evaluate(() => __T.hist.length);
  await preset('babel'); await page.evaluate(() => { __T.S.panX = 0; __T.S.panY = 0; __T.sync(); __T.record(); }); await go('form'); await page.waitForTimeout(300);
  let h = await n(); await drag('.crow[data-row=gmove] .wsPad', .5, .5, .8, .25);
  const at = await page.evaluate(() => [__T.S.panX, __T.S.panY]); assert.ok(at[0] > .5 && at[1] < -.4, JSON.stringify(at)); assert.equal(await n(), h + 1);
  await drag('.crow[data-row=gmove] .wsPad', .8, .25, .2, .9, true); assert.deepEqual(await page.evaluate(() => [__T.S.panX, __T.S.panY]), at, 'Escape'); assert.equal(await n(), h + 1);
  await preset('bx1'); await page.evaluate(() => { __T.S.bxMod = 'size'; __T.S.bxRng = { size: { lo: .3, hi: 1.2 } }; __T.sync(); __T.record(); }); await go('tone'); await page.waitForTimeout(400);
  h = await n(); const rg = () => page.evaluate(() => __T.S.bxRng.size), a = await rg();
  await drag('.crow[data-row=brng] .wsRg:not([hidden])', .8, .5, .6, .5); const b = await rg(); assert.equal(b.lo, a.lo); assert.ok(b.hi < a.hi); assert.equal(await n(), h + 1);
  await drag('.crow[data-row=brng] .wsRg:not([hidden])', .41, .5, .6, .5); const c = await rg(); assert.ok(c.lo > b.lo && Math.abs((c.hi - c.lo) - (b.hi - b.lo)) < .03, 'between the ends moves both ' + JSON.stringify([b, c]));
  assert.deepEqual(page.errors, []);
});

test('Navigation: every section and shared category is one step away on every size, Surprise me outside', async () => {
  for (const [w, h] of [[320, 568], [375, 667], [390, 844], [430, 932], [820, 1180], [844, 390], [1180, 820], [1470, 900]]) {
    const c = await br.newContext({ viewport: { width: w, height: h } });
    try {
      const p = await open(c, srv.origin); await p.waitForTimeout(600);
      for (const k of ['babel', 'city0', 'aur1', 'dg1']) {
        await p.evaluate(k => { const q = __T.PRESETS[k] ? k : Object.keys(__T.PRESETS).find(p => __T.PRESETS[p].kind === 'diagram'); __T.presetApply(q); __T.sync(); __T.req(); }, k); await p.waitForTimeout(250);
        const r = await p.evaluate(async () => {
          const wait = ms => new Promise(r => setTimeout(r, ms)), own = UWWS.secs().map(s => s[1]), shared = ['Colour', 'Flair', 'Motion', 'Message'];
          const name = b => (b.querySelector('b') || b.querySelector('span') || b).textContent.trim();
          const pager = document.querySelector('.hyPgM'), phone = pager && pager.offsetWidth > 0;
          if (phone) { UWWS.go(UWWS.secs()[0][0], true); await wait(300); pager.click(); await wait(350); } else { UWWS.go(UWWS.secs()[0][0], true); await wait(250); }
          const L = [...document.querySelectorAll(phone ? '.hyIxB' : '.wsNav .wsTab, .hySec')].filter(b => b.offsetWidth);
          const off = L.filter(b => { const q = b.getBoundingClientRect(); return q.width < 28 || q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1 && phone && !b.closest('.hyIx'); }).map(name);
          const text = L.map(name), title = [...document.querySelectorAll('.wsTitle, .wsHead b, .wsPanelT')].map(e => e.textContent).join(' '), missing = [...own, ...shared].filter(n => !text.includes(n) && !title.includes(n) && !document.querySelector(`.wsSec.on`)?.textContent.includes(n));
          const s = document.querySelector('.wsNew').getBoundingClientRect();
          if (phone) pager.click();
          return { off, missing, surprise: s.width > 40 && s.right <= innerWidth && !document.querySelector('.wsNew').closest('.wsNav, .hyIx') };
        });
        assert.deepEqual(r, { off: [], missing: [], surprise: true }, `${w} by ${h}, ${k}`);
      }
      assert.deepEqual(p.errors, []);
    } finally { await c.close(); }
  }
});

test('A control that cannot act is dimmed with its reason, keeps its value, is out of reach and is left alone by Randomize', async () => {
  const r = await page.evaluate(async () => { const T = __T, wait = t => new Promise(r => setTimeout(r, t)), out = {}, grp = q => [...document.querySelectorAll(`.crow[data-row="${q}"] .grp`)].find(g => g.offsetHeight > 30);
    const look = q => { const g = grp(q), w = g.querySelector('.why'); return { off: g.classList.contains('gated'), why: w.offsetHeight > 0 ? w.textContent : '', reach: [...g.querySelectorAll('button,input,[tabindex="0"]')].filter(e => !e.closest('[inert]') && !e.hidden).length }; };
    const show = async (k, ch, sec) => { T.presetApply(k); T.S.kind = T.PRESETS[k].kind; Object.assign(T.S, ch); T.sync(); T.req(); await wait(500); UWWS.go(sec, true); await wait(450); };
    await show('chart3', {}, 'data'); out.points = look('kr_chN'); out.stray = look('kr_chCorr'); const before = [T.S.chN, T.S.warp];
    const rand = [...document.querySelectorAll('button.wsRand')].find(e => e.offsetParent), was = JSON.stringify(T.S); out.rolled = 0; for (let i = 0; i < 8; i++) { rand.click(); await wait(120); if (JSON.stringify(T.S) !== was) out.rolled++; if (T.S.chN !== before[0] || T.S.warp !== before[1]) { out.moved = [T.S.chN, T.S.warp]; break; } Object.assign(T.S, JSON.parse(was)); T.sync(); await wait(60); }
    T.S.chDot = 'tone'; T.sync(); await wait(500); out.pointsBack = look('kr_chN'); out.kept = JSON.stringify(before) === JSON.stringify([T.S.chN, T.S.warp]);
    await show('chart3', { chField: 'clouds' }, 'data'); out.strayField = look('kr_chCorr');
    await show('dia7', {}, 'struct'); out.dir = look('kr_dgDir'); await show('dia7', { dgHead: 'open' }, 'struct'); out.dirBack = look('kr_dgDir'); return out; });
  for (const k of ['points', 'stray', 'dir']) { assert.ok(r[k].off && r[k].why.length > 20, `${k} says why`); assert.equal(r[k].reach, 0, `${k} cannot be reached`); }
  for (const k of ['pointsBack', 'strayField', 'dirBack']) { assert.ok(!r[k].off && !r[k].why, `${k} is available again`); assert.ok(r[k].reach > 0); }
  assert.ok(r.kept); assert.equal(r.moved, undefined, 'Randomize changed a dimmed control'); assert.ok(r.rolled >= 6, 'Randomize still changes the rest');
});

test('Chart: Hill is still Hill after a visit to Scatter, and Scatter draws the same', async () => {
  const r = await page.evaluate(async () => { const T = __T, wait = t => new Promise(r => setTimeout(r, t)); T.presetApply('chart0'); Object.assign(T.S, { kind: 'chart', chRel: 'trend', chTrend: 'arc' }); T.sync(); await wait(400); UWWS.go('data', true); await wait(400);
    const pick = async k => { document.querySelector(`.crow[data-row="kr_chRel"] .chip[data-k="${k}"]`).click(); await wait(200); }, pic = s => { const c = UWST.renderTo(s, null, 300, 400, 1); return c.toDataURL(); };
    await pick('scatter'); const s = JSON.parse(JSON.stringify(T.S)), same = pic(s) === pic({ ...s, chTrend: 'scatter' }); await pick('trend'); return { same, rel: T.S.chRel, trend: T.S.chTrend }; });
  assert.deepEqual(r, { same: true, rel: 'trend', trend: 'arc' });
});

test('A slider shows the value the piece has, in every starting point', { timeout: 120000 }, async () => {
  const off = await page.evaluate(async () => { const T = __T, out = []; for (const k of Object.keys(T.PRESETS)) { T.presetApply(k); T.S.kind = T.PRESETS[k].kind || 'glyphs'; T.sync(); await new Promise(r => setTimeout(r, 120)); window.__krRefresh && __krRefresh();
    for (const [i, key] of [...document.querySelectorAll('.krWrap.kr-' + T.S.kind + ' input[type=range]')].map(i => [i, i.dataset.key || i.id])) { if (i.hidden || i.closest('.crow').hidden || i.dataset.inv != null || typeof T.S[key] !== 'number') continue; const v = T.S[key]; if (v >= +i.min && v <= +i.max && Math.abs(+i.value - v) > 1e-9) out.push(`${k} ${key}: ${v} shown as ${i.value}`); } } return [...new Set(out)]; });
  assert.deepEqual(off, []);
});

// Up to v138 about 1 in 14 Formula surprises was an empty or almost empty picture: lines in the colour of their ground.
test('Surprise me never hands over an empty picture, stays one step, and leaves the other mediums alone', { timeout: 120000 }, async () => {
  for (const [k, n] of [['fs3', 24], ['aur1', 10], ['sigil', 10]]) {
    await preset(k); await page.waitForTimeout(400);
    const r = await page.evaluate(async n => { const kind = __T.S.kind, out = []; for (let i = 0; i < n; i++) { const a = __T.hist.length; __WS.piece(); out.push([__VARY.seen(__T.S), __T.hist.length - a, __T.S.kind === kind]); await new Promise(r => setTimeout(r, 10)); } return out; }, n);
    assert.ok(r.every(x => x[2]), 'same medium'); assert.ok(r.every(x => x[1] <= 1), 'one step each'); assert.ok(r.every(x => x[0] >= .003), `${k}: ${r.map(x => x[0].toFixed(4)).join(' ')}`);
  }
  /* what a medium remembers is the piece you left there, not a roll that was thrown away */
  await preset('fs3'); await page.evaluate(() => { __T.S.seed = 'mine01'; __WS.medium(); });
  assert.equal(await page.evaluate(() => JSON.parse(UWStore.lsGet('glyphloom-typemem')).formula.__seed), 'mine01');
  assert.deepEqual(page.errors, []);
});

test('Glyphs and Score: placement, marks and colour can each be drawn again alone, and a new seed changes everything together', async () => {
  const p = page;
  const out = await p.evaluate(() => {
    const T = __T, r = {}, N = JSON.stringify;
    const g = () => { const q = T.compute(900, 640, 0); return { blank: q.C.map(c => c ? 1 : 0).join(''), v: N([...q.V].map(x => +x.toFixed(4))), chars: q.C.join('|') + N((q.B || []).map(b => b[3])), order: N((q.B || []).map(b => b.slice(0, 3))) }; };
    for (const k of ['tongues', 'biolum', 'palimpsest', 'scripture', 'moonlit']) {
      T.presetApply(k); const S = T.S; S.kind = 'glyphs'; S.seed = 'c4d009'; S.sparks = 0; S.sdPin = null; const a = g();
      S.sdPin = ['c4d009', '', 'aa11bb']; const m = g(); S.sdPin = ['c4d009', 'bb22cc', '']; const pl = g(); S.sdPin = ['c4d009', '', '']; const same = g(); S.sdPin = ['old', 'x1', 'x2']; const stale = g();
      r[k] = { marksKeepPlace: m.chars !== a.chars && (k === 'palimpsest' || m.v === a.v), placeMoves: pl.v !== a.v, same: N(same) === N(a), stale: N(stale) === N(a) };
    }
    return r;
  });
  for (const [k, v] of Object.entries(out)) assert.deepEqual(v, { marksKeepPlace: true, placeMoves: true, same: true, stale: true }, k);
  // from the menu: one step in History each, the pieces that should stay do
  const ui = await p.evaluate(() => {
    const T = __T; T.presetApply('score8'); T.S.kind = 'score'; T.S.seed = 'c4d009'; T.sync(); const last = T.hist[T.hist.length - 1]; __WS.part('place'); const a = T.S.sdPin.slice(); __WS.part('marks'); const b = T.S.sdPin.slice(); const pin = JSON.stringify(b); __WS.part('colour'); return { h: T.hist.length - 1 - T.hist.lastIndexOf(last), a: a[1] !== '' && a[2] === '', b: b[1] === a[1] && b[2] !== '', kept: JSON.stringify(T.S.sdPin) === pin && T.S.seed === 'c4d009' };
  });
  assert.deepEqual(ui, { h: 3, a: true, b: true, kept: true });
});

test('Glyphs: the original starting points stand beside the recomposed ones, and none is called old, new or version', async () => {
  const p = page;
  const L = await p.evaluate(() => Object.entries(__T.PRESETS).filter(([, v]) => (v.kind || 'glyphs') === 'glyphs').map(([k, v]) => [k, v.n]));
  const n = L.map(q => q[1]); for (const q of ['Manuscript', 'Deep sea', 'Desert script', 'Sigil', 'Blackletter hymn']) assert.ok(n.includes(q), q);
  assert.equal(new Set(n).size, n.length); assert.ok(!n.some(q => /\b(old|new|original|version|v?\d)\b/i.test(q)));
});

test('Glyphs: a new colour keeps every letter and every place, on dark and pale palettes', async () => {
  const p = page;
  const bad = await p.evaluate(() => {
    const T = __T, o = [], g = () => { const q = T.compute(900, 640, 0); return q.C.join('|') + JSON.stringify((q.B || []).map(b => b.slice(0, 4))); };
    for (const k of ['tongues', 'spill', 'scripture', 'caravan']) for (let i = 0; i < 4; i++) { T.presetApply(k); T.S.kind = 'glyphs'; T.S.seed = 'c4d009'; T.sync(); const a = g(), was = T.S.palette; __WS.part('colour'); if (g() !== a || T.S.palette === was) o.push(k + ' ' + T.S.palette); }
    return o;
  });
  assert.deepEqual(bad, []);
});

test('Glyphs and Score: a pale palette puts away the Glow a dark start came with, and leaves a Glow set by hand', async () => {
  const p = page;
  const r = await p.evaluate(() => {
    const T = __T, o = {}, pick = k => { __WS.pal(k); return +T.S.bloom || 0; };
    for (const [kind, k] of [['glyphs', 'tongues'], ['score', 'score8']]) {
      T.presetApply(k); T.S.kind = kind; T.S.palette = 'ember'; T.S.bloom = .6; o[kind] = [pick('pastel'), pick('bauhaus'), pick('ember')];
      T.S.bloom = .3; o[kind].push(pick('pastel'), pick('ember')); T.S.bloom = 0; o[kind].push(pick('pastel'), pick('ember'));
    }
    return o;
  });
  for (const k of ['glyphs', 'score']) assert.deepEqual(r[k], [0, 0, .6, .3, .3, 0, 0], k);
});

test('Letter styles are one row that slides: the chosen one stays in sight, looking along the row and pulling it choose nothing', async () => {
  for (const [w, h, touch] of [[1360, 900, false], [390, 844, true]]) {
    const p = await open(await br.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), srv.origin);
    await p.evaluate(() => { __UNO.startFrom('babel', 'q'); UWWS.go('letters', true); }); await p.waitForTimeout(700);
    const row = () => p.evaluate(() => { const b = document.getElementById('fontk'), r = b.getBoundingClientRect(), c = b.querySelector('[aria-pressed=true]').getBoundingClientRect(); return { rows: new Set([...b.children].filter(e => !e.hidden).map(e => Math.round(e.getBoundingClientRect().top))).size, slides: b.scrollWidth > b.clientWidth + 40, left: Math.round(b.scrollLeft), seen: c.left >= r.left - 1 && c.right <= r.right + 1, font: __T.S.font, wide: document.documentElement.scrollWidth <= innerWidth }; });
    let a = await row(); assert.equal(a.rows, 1); assert.ok(a.slides); assert.ok(a.seen); assert.ok(a.wide);
    await p.evaluate(() => { __T.S.font = Object.keys(__T.TYPES || {}).pop() || document.querySelector('#fontk').lastElementChild.dataset.k; __T.sync(); }); await p.waitForTimeout(900); a = await row(); assert.ok(a.seen, 'the last style is brought into sight'); assert.ok(a.left > 40);
    await p.evaluate(() => { document.getElementById('fontk').scrollLeft = 0; __T.sync(); }); await p.waitForTimeout(500); const b = await row(); assert.equal(b.left, 0, 'looking along the row is left alone'); assert.equal(b.font, a.font);
    if (!touch) { const r = await p.evaluate(() => { const r = document.getElementById('fontk').getBoundingClientRect(); return [r.right - 40, r.top + r.height / 2]; }); await p.mouse.move(r[0], r[1]); await p.mouse.down(); await p.mouse.move(r[0] - 150, r[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200); const c = await row(); assert.ok(c.left > 100, 'pulled'); assert.equal(c.font, a.font); await p.mouse.click(r[0] - 160, r[1]); await p.waitForTimeout(300); assert.notEqual((await row()).font, a.font, 'a click still chooses'); }
    assert.deepEqual(p.errors, []); await p.context().close(); }
});

test('The Menu button is the Un³ logo and is still called Menu; the medium follows it as an equation', async () => {
  for (const [w, h, s] of [[1360, 900, '.dfwMenu'], [390, 844, '.dfHead .dfMenu'], [320, 640, '.dfHead .dfMenu']]) {
    const p = await open(await br.newContext({ viewport: { width: w, height: h } }), srv.origin);
    const r = await p.evaluate(s => { const b = document.querySelector(s), v = b.querySelector('svg.uwLogo'), q = v.getBoundingClientRect(), c = b.getBoundingClientRect(); return { name: b.getAttribute('aria-label'), n: v.querySelectorAll('path').length, h: q.height, in: q.left >= c.left && q.right <= c.right, tall: c.height, wide: document.documentElement.scrollWidth <= innerWidth, eq: [...document.querySelectorAll('.wsMed span')].map(e => e.textContent).slice(0, 2).join(' '), said: document.querySelector('.wsMed').getAttribute('aria-label') }; }, s);
    assert.equal(r.name, 'Menu'); assert.equal(r.n, 3); assert.match(r.eq, /^= \w+/); assert.doesNotMatch(r.said, /=/); assert.ok(r.h >= 24); assert.ok(r.in && r.wide); assert.ok(r.tall >= 44); await p.context().close(); }
});

test('Score: every starting point has a way to vary, stays itself, and never comes out empty', async () => {
  const p = page;
  const r = await p.evaluate(() => {
    const T = __T, bad = [], names = [], keep = JSON.stringify(T.S);
    for (const [k, v] of Object.entries(T.PRESETS)) if (v.kind === 'score') {
      names.push(v.n); if (!UW_FAM[k]) { bad.push(k + ' has no family'); continue; }
      let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, sigs = new Set();
      for (let i = 0; i < 6; i++) { T.presetApply(k); T.S.kind = 'score'; T.S.seed = 'c4d00' + i; const f = UW_FAM[k](r); for (const key in f) if (!(key in T.S)) bad.push(k + ' ' + key); Object.assign(T.S, f); const l = __VARY.look(T.S); sigs.add(l.px); if (__VARY.seen(T.S) < .001) bad.push(k + ' empty ' + i); }
      if (sigs.size < 6) bad.push(k + ' repeats');
    }
    T.S = JSON.parse(keep); return { bad, names };
  });
  assert.deepEqual(r.bad, []); assert.equal(new Set(r.names).size, r.names.length); assert.ok(r.names.length >= 37);
});

test('Glyphs: the choice of where large letters go shows two different pictures', async () => {
  const p = page;
  const r = await p.evaluate(async () => {
    const T = __T, keep = JSON.stringify(T.S), W = ms => new Promise(r => setTimeout(r, ms));
    T.presetApply('biolum'); T.S.kind = 'glyphs'; T.sync(); await W(200);
    const h = [...document.querySelectorAll('.insp button[aria-expanded=false]')].find(b => b.offsetParent && /^Letters/.test(b.textContent.trim())); if (h) h.click(); await W(200);
    const box = document.querySelector('[data-key=gBigAt]'); box.scrollIntoView({ block: 'center' }); await W(400);
    const out = [...box.querySelectorAll('canvas')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) > 40) n++; return [n, c.toDataURL()]; });
    T.S = JSON.parse(keep); T.sync(); return { ink: out.map(x => x[0]), same: out[0][1] === out[1][1] };
  });
  assert.ok(r.ink.every(n => n > 100), JSON.stringify(r.ink)); assert.equal(r.same, false);
});
