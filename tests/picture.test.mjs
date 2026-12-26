// Formula by picture (fm_pic.js): the pictures and the equation are two views of one configuration.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const start = async (w = 1360, h = 900) => { const p = await open(await browser.newContext({ viewport: { width: w, height: h } }), srv.origin); await p.evaluate(() => { __UNO.startFrom('fs11', 'q'); UWWS.go('pic', true); }); await p.waitForTimeout(400); return p; };
const pressed = p => p.evaluate(() => [...document.querySelectorAll('.fmpP [aria-pressed=true]')].filter(e => e.offsetParent).map(e => e.dataset.k));

test('every curve with every layer behaviour is read back as what was chosen, and shows something', async () => {
  const p = await start(); const bad = await p.evaluate(() => { const F = UWFMPIC, v = __WS.now(), out = []; for (const c in F.CURVES) for (const m in F.MOVES) { const flat = /coast|cells|ripples/.test(c), a = F.withMove(F.withCurve(v, c), m); if (F.curveOf(a) !== c || !flat && F.moveOf(a) !== m) out.push([c, m, F.curveOf(a), F.moveOf(a)]); if (__VARY.seen(a) < .004) out.push([c, m, 'empty']); } return out; });
  assert.deepEqual(bad, []); assert.deepEqual(p.errors, []); await p.context().close(); });

test('a picture writes the equation, the equation presses the picture, and each choice is one step that Undo takes back', async () => {
  const p = await start(), n = () => p.evaluate(() => __T.hist.length), S0 = await p.evaluate(() => JSON.stringify([__T.S.fmSys, __T.S.fmP, __T.S.fmL, __T.S.fmCopies, __T.S.fmEv]));
  assert.deepEqual(await pressed(p), ['petals', 'grow']); const h = await n();
  await p.click('#fmpCurve [data-k=loops]'); await p.waitForTimeout(150); assert.equal(await n(), h + 1); assert.deepEqual(await pressed(p), ['loops', 'grow']); assert.equal(await p.evaluate(() => __T.S.fmSys), 'spiro');
  await p.click('#fmpLayers [data-k=turn]'); await p.waitForTimeout(150); assert.equal(await n(), h + 2); assert.deepEqual(await pressed(p), ['loops', 'turn']); assert.match(await p.textContent('.fmpEq'), /turned 0° → 100°/);
  await p.evaluate(() => { __T.S.fmP = { ...__T.S.fmP, spiro: { ...__T.S.fmP.spiro, d: '7/2' } }; __T.S.fmL = { ...__T.S.fmL, rot: 0 }; __T.sync(); }); await p.waitForTimeout(500);
  assert.match(await p.textContent('.fmpEq'), /7\/2/); assert.deepEqual(await pressed(p), ['loops', 'nest']);
  await p.evaluate(() => { __T.record(); for (let i = 0; i < 3; i++) document.querySelector('.wsUR button').click(); }); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => JSON.stringify([__T.S.fmSys, __T.S.fmP, __T.S.fmL, __T.S.fmCopies, __T.S.fmEv])), S0); assert.deepEqual(p.errors, []); await p.context().close(); });

test('colours, seed and the line stay when the curve changes, and a curve keeps its own numbers', async () => {
  const p = await start(); const r = await p.evaluate(() => { const F = UWFMPIC, v = __WS.now(), a = F.withCurve(v, 'rose'), b = F.withCurve(a, 'petals'); return [['palette', 'seed', 'fmM', 'cmFormula', 'fmCopies', 'fmBlend', 'bloom'].filter(k => JSON.stringify(v[k]) !== JSON.stringify(a[k])), JSON.stringify(v.fmP.fourier) === JSON.stringify(b.fmP.fourier)]; });
  assert.deepEqual(r, [[], true]); await p.context().close(); });

test('the equation is one tap away, with the number you tapped in hand', async () => {
  const p = await start(); await p.click('#fmpCurve [data-k=figure]'); await p.waitForTimeout(200); await p.click('.fmpEq [data-id=ph]'); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => UWWS.active()), 'eq'); assert.equal(await p.evaluate(() => document.querySelector('.eqT.on').dataset.id), 'ph'); await p.context().close(); });

test('keyboard: arrows move between pictures, Enter chooses; sliders write exact values', async () => {
  const p = await start(); await p.focus('#fmpCurve [data-k=rose]'); await p.keyboard.press('ArrowRight'); assert.equal(await p.evaluate(() => document.activeElement.dataset.k), 'loops'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => __T.S.fmSys), 'spiro');
  await p.click('#fmpCurve [data-k=figure]'); await p.waitForTimeout(200); const ph = await p.evaluate(() => { const i = document.querySelector('[data-pic="lissajous.ph"]'); i.value = +i.value + Math.PI / 12; i.dispatchEvent(new Event('input', { bubbles: true })); return __T.S.fmP.lissajous.ph; }); assert.equal(ph, '7*pi/12'); await p.context().close(); });

test('changing the piece while small pictures wait drops the old ones, and closing the section stops them', async () => {
  const p = await start(); const r = await p.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t)), b = k => document.querySelector(`#fmpCurve [data-k=${k}]`); for (let i = 0; i < 5 && !(i && __VARY.st.dropped); i++) for (const k of ['rose', 'loops', 'figure', 'ring', 'rose', 'petals']) { b(k).click(); await w(160 - i * 20); } /* a busy machine can fall between two pictures, so ask again */ UWWS.go('draw', true); await w(400); const n = __VARY.st.drawn; await w(900); return [__VARY.st.dropped, __VARY.st.drawn - n, __VARY.idle()]; });
  assert.ok(r[0] > 0); assert.ok(r[1] <= 1, 'pictures still drawn after closing: ' + r[1]); await p.context().close(); });

test('phone: the rows slide sideways and open on what is chosen', async () => {
  const p = await open(await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), srv.origin); await p.evaluate(() => { __UNO.startFrom('fs11', 'q'); UWWS.go('pic', true); }); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const C = document.querySelector('#fmpCurve'), c = C.querySelector('[aria-pressed=true]').getBoundingClientRect(), q = C.getBoundingClientRect(), seen = c.left >= q.left - 1 && c.right <= Math.min(q.right, innerWidth) + 1; C.scrollLeft = 9999; return [seen, C.scrollLeft > 200, document.documentElement.scrollWidth <= innerWidth]; });
  assert.deepEqual(r, [true, true, true]); assert.deepEqual(p.errors, []); await p.context().close(); });
test('a filled curve is never empty, whatever its number of petals; a piece saved before keeps its picture', async () => {
  const p = await start(); const r = await p.evaluate(() => { const F = UWFMPIC, o = [], at = (k, c, f) => { __UNO.startFrom(k, 'q'); const v = F.withCurve(__WS.now(), c); f && f(v); return __VARY.look(v).seen; };
    for (const n of ['1', '2', '3', '4', '5', '7', '7/3', '5/2', '9']) for (const layers of [1, 7]) { const s = at('fs14', 'rose', v => { v.fmP.polar.k = n; v.fmCopies = layers; }); if (s < .02) o.push(`rose ${n} x${layers}: ${s}`); }
    if (at('fs6', 'ripples') < .02) o.push('ripples from Voronoi'); return [o, at('fs14', 'rose', v => { v.rver = '2026-12-25.starts'; })]; });
  assert.deepEqual(r[0], []); assert.ok(r[1] < .02); await p.context().close();
});
