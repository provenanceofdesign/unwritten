/* Clear controls: every slider says what its ends do, closed sections say what they hold, Colour starts with ready-made palettes */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
const wait = (p, ms) => p.waitForTimeout(ms);
const page = async (o = {}) => { const c = await br.newContext({ viewport: { width: 1470, height: 900 }, ...o }), p = await open(c, srv.origin, 'test.html'); await wait(p, 900); return p; };
const kind = (p, k) => p.evaluate(async k => { const q = Object.keys(__T.PRESETS).find(x => (__T.PRESETS[x].kind || 'glyphs') === k); __T.presetApply(q); __T.S.kind = k; __T.sync(); __T.record(); __T.req(); await new Promise(r => setTimeout(r, 500)); }, k);
const go = async (p, s) => { await p.evaluate(s => UWWS.go(s, true), s); await wait(p, 350); };
/* numbers that say everything already, and moves whose direction depends on the picture */
const PLAIN = /^(Seed|Colour seed|Direction|Hatch angle|Hatch spacing|Grid angle|Rotation|Turn|Phase|Position [xy]|Across|Down|Lean|Reach|Scale|First fold|Second fold|Stretch across|Stretch down|Break up|Curl|Evenness|Ends at|Swings.*|.*, last layer)$/;
for (const L of [['glyphs', 'score', 'burst'], ['contours', 'aurora', 'city'], ['flow', 'chart', 'diagram', 'formula']]) test(`${L.join(', ')}: sliders say what their ends do, closed sections what they hold`, async () => {
  const p = await page(), miss = [];
  for (const k of L) { await kind(p, k);
    for (const s of await p.evaluate(() => UWWS.secs().map(s => s[0]))) { await go(p, s);
      miss.push(...await p.evaluate(() => [...document.querySelectorAll('.bench .tuner')].filter(t => t.checkVisibility()).map(t => { const e = t.nextElementSibling; if (e && e.matches('.cmSee') && e.checkVisibility() && e.width > 40) return null; const ok = e && e.matches('.clE') && e.checkVisibility() && [...e.children].every(x => x.textContent && x.scrollWidth <= x.clientWidth + 1); return ok ? '' : t.getAttribute('aria-label'); }).filter(Boolean)));
      const said = await p.evaluate(() => [...document.querySelectorAll('.hySec>span')].filter(e => e.checkVisibility()).map(e => [e.textContent, e.scrollWidth <= e.clientWidth + 1])); assert.ok(said.length && said.every(([t, fits]) => t && fits), k + ' ' + JSON.stringify(said)); } }
  assert.deepEqual([...new Set(miss)].filter(n => !PLAIN.test(n)), []); await p.context().close();
});
test('Colour: palettes, then one colour, then all of them, and looking changes nothing', async () => {
  const p = await page(); await kind(p, 'glyphs'); const s0 = await p.evaluate(() => JSON.stringify(__T.S)); await go(p, 'colour');
  const y = await p.evaluate(() => ['#palette', '.clH', '.ctStrip', '.ctAdjL', '#pwHue+.tuner'].map(q => document.querySelector(q).getBoundingClientRect().top));
  assert.deepEqual(y, [...y].sort((a, b) => a - b)); assert.equal(await p.evaluate(() => JSON.stringify(__T.S)), s0); await p.context().close();
});
test('phone: the ends fit in the drawer and hide with their slider', async () => {
  const p = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await kind(p, 'burst'); await go(p, 'pattern');
  const r = await p.evaluate(() => [...document.querySelectorAll('.clE')].filter(e => e.checkVisibility()).map(e => [e.previousElementSibling.checkVisibility(), e.getBoundingClientRect().right <= innerWidth]));
  assert.ok(r.length > 4 && r.every(q => q[0] && q[1]), JSON.stringify(r)); await p.context().close();
});
test('Colour shows what it does: strips under the sliders, two pictures for the colours, square pictures for how they move', async () => {
  const p = await page(); await kind(p, 'glyphs'); await go(p, 'colour');
  const S = () => p.evaluate(() => JSON.stringify(__T.S)), s0 = await S();
  const L = await p.evaluate(() => ['pwHue', 'pwWarm', 'pwViv', 'pwCon', 'contrast'].map(id => { const c = document.getElementById(id).nextElementSibling._see, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 40) seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return [c.checkVisibility(), seen.size > 8]; }));
  assert.deepEqual(L, Array(5).fill([true, true]));
  await p.locator('.dnSteps button').nth(2).click();
  const sq = await p.evaluate(() => [...document.querySelectorAll('.ctLinks>.chip')].map(b => { const r = b.getBoundingClientRect(); return [b.getAttribute('aria-label'), Math.abs(r.width - r.height) < 1.5, r.width >= 44, b.textContent]; }));
  assert.deepEqual(sq, ['Even spread', 'Opposites', 'Neighbours', 'Free'].map(n => [n, true, true, '']));
  assert.equal(await S(), s0, 'looking changes nothing');
  /* the strip is pressed like its slider: right of the middle is warmer, and Undo takes it back in one step */
  const c = p.locator('#pwWarm+.tuner+.cmSee'); await c.scrollIntoViewIfNeeded(); const b = await c.boundingBox(); await p.mouse.click(b.x + b.width * .8, b.y + b.height / 2); await wait(p, 900);
  assert.ok(await p.evaluate(() => +__T.S.pwWarm > 0)); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await wait(p, 500); assert.equal(await p.evaluate(() => +__T.S.pwWarm || 0), 0);
  await p.locator('.cmTwo>button', { hasText: 'One colour' }).click(); await wait(p, 400); assert.equal(await p.evaluate(() => !!__T.S.mono), true);
  assert.equal(await p.locator('.cmTwo>button[aria-pressed=true]').innerText(), 'One colour'); await p.locator('.cmTwo>button', { hasText: 'Whole palette' }).click(); await wait(p, 400); assert.equal(await p.evaluate(() => !!__T.S.mono), false);
  await p.context().close();
});
test('Change one colour on the donut: one step at a time, a drag is one step back, the wheel is still there', async () => {
  const p = await page(); await kind(p, 'glyphs'); await go(p, 'colour'); await wait(p, 600);
  const S = () => p.evaluate(() => JSON.stringify(__T.S)), s0 = await S(), seen = () => p.evaluate(() => ['.dnCrop canvas', '.dnRail', '.ctLinks', '.ctLines', '.ctOrb'].map(q => { const e = q === '.dnCrop canvas' ? document.querySelector('.dnCrop') : document.querySelector(q); return e.checkVisibility(); }));
  const want = [[true, false, false, false, false], [true, true, false, false, false], [true, true, true, false, false], [true, true, true, true, false]];
  for (let i = 0; i < 4; i++) { await p.locator('.dnSteps button').nth(i).click(); assert.deepEqual(await seen(), want[i], 'step ' + (i + 1)); }
  await p.locator('.dnSwap').click(); assert.deepEqual((await seen()).slice(0, 2).concat((await seen())[4]), [false, false, true]); await p.locator('.dnSwap').click(); await p.locator('.dnSteps button').first().click();
  assert.equal(await S(), s0, 'looking changes nothing');
  /* choose the last colour in the row, press the icing: that colour goes there, the others stay, and Undo takes it back once */
  const cols = () => p.evaluate(() => [...document.querySelectorAll('.ctStrip>.ctSw')].map(e => getComputedStyle(e).backgroundColor)), c0 = await cols();
  await p.locator('.ctStrip>.ctSw').last().click(); const c = p.locator('.dnHost'); await c.scrollIntoViewIfNeeded(); const b = await c.boundingBox();
  await p.mouse.move(b.x + b.width * .5, b.y + b.height * .68); await p.mouse.down(); await p.mouse.move(b.x + b.width * .3, b.y + b.height * .62, { steps: 5 }); await p.mouse.up(); await wait(p, 900);
  const c1 = await cols(); assert.deepEqual(c1.slice(0, -1), c0.slice(0, -1)); assert.notEqual(c1.at(-1), c0.at(-1)); assert.equal(c1.length, c0.length);
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await wait(p, 500); assert.deepEqual(await cols(), c0, 'one Undo');
  /* past the edge a colour stays on the edge: nothing is ever removed */
  await p.mouse.move(b.x + b.width * .5, b.y + b.height * .68); await p.mouse.down(); await p.mouse.move(b.x - 200, b.y + b.height * .62, { steps: 5 }); await p.mouse.up(); await wait(p, 500); assert.equal((await cols()).length, c0.length);
  await p.context().close();
});
