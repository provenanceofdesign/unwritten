/* On a phone nothing blinks or jumps by itself (Rin 12-26: "It's kinda glitchy on my phone.") */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
const phone = async () => { const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await open(c, srv.origin, 'test.html'); await p.waitForTimeout(900); return p; };
test('choosing a starting point keeps every small picture, and the drawer opens with its buttons in place', async () => {
  const p = await phone();
  await p.waitForFunction(() => [...document.querySelectorAll('#kindk canvas')].every(c => c.dataset.pvk), null, { timeout: 20000 });
  await p.evaluate(() => { window.Y = []; window.ON = 1; (function f() { const e = document.querySelector('.wsFoot'); if (e.checkVisibility()) Y.push(Math.round(e.getBoundingClientRect().top)); if (ON) requestAnimationFrame(f); })(); });
  await p.locator('.wsMed:visible').first().tap(); await p.waitForTimeout(1300);
  const y = await p.evaluate(() => { ON = 0; return [...new Set(Y)]; }); assert.equal(y.length, 1, 'the buttons stay at one height: ' + y);
  await p.waitForFunction(() => [...document.querySelectorAll('#presets .chip:not([hidden])')].every(b => b.dataset.dn), null, { timeout: 30000 });
  /* one with another typeface used to redraw them all */
  const r = await p.evaluate(async () => {
    const T = __T, L = [...document.querySelectorAll('#kindk canvas,#presets .chip:not([hidden]) canvas')], was = L.map(c => c.toDataURL()), S0 = T.S.font;
    const b = [...document.querySelectorAll('#presets .chip:not([hidden])')].find(b => { const f = T.PRESETS[b.dataset.k].font; return f && f !== S0; }); b.click();
    let bad = 0; const t0 = performance.now(); while (performance.now() - t0 < 2000) { await new Promise(requestAnimationFrame); const N = [...document.querySelectorAll('#kindk canvas,#presets .chip:not([hidden]) canvas')]; if (N.length !== L.length || N.some((c, i) => c !== L[i])) bad++; }
    return { bad, same: L.every((c, i) => c.toDataURL() === was[i]), font: T.S.font !== S0, on: b.getAttribute('aria-pressed') };
  });
  assert.deepEqual(r, { bad: 0, same: true, font: true, on: 'true' }); assert.deepEqual(p.errors, []); await p.context().close();
});
test('a finger that scrolls over a colour strip changes nothing; along it, the colour follows', async () => {
  const p = await phone(), cdp = await p.context().newCDPSession(p); await p.evaluate(() => UWWS.go('colour', true)); await p.waitForTimeout(900);
  const drag = async (dx, dy) => { const [x, y] = await p.evaluate(async () => { const c = document.querySelector('#pwWarm+.tuner+.cmSee'); c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 300)); const r = c.getBoundingClientRect(); return [r.x + r.width * .4, r.y + r.height / 2]; });
    const t = (type, L) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: L }); await t('touchStart', [{ x, y }]); for (let i = 1; i <= 10; i++) { await t('touchMove', [{ x: x + dx * i / 10, y: y + dy * i / 10 }]); await p.waitForTimeout(16); } await t('touchEnd', []); await p.waitForTimeout(700);
    return p.evaluate(() => [+__T.S.pwWarm || 0, __T.hist.length]); };
  const h = await p.evaluate(() => __T.hist.length); assert.deepEqual(await drag(4, -130), [0, h]);
  const [w, h2] = await drag(100, 3); assert.ok(w > .1, 'warmer: ' + w); assert.equal(h2, h + 1); await p.context().close();
});
test('a finger scrolls past the donut, its light bar and the wheel without changing a colour; on a sprinkle or a tap, the colour follows', async () => {
  const p = await phone(), cdp = await p.context().newCDPSession(p); await p.evaluate(() => UWWS.go('colour', true)); await p.waitForTimeout(1200);
  const see = async (q, fx, fy) => p.evaluate(async ([q, fx, fy]) => { const c = document.querySelector(q); c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 300)); const r = c.getBoundingClientRect(); return [r.x + r.width * fx, r.y + r.height * fy]; }, [q, fx, fy]);
  const state = () => p.evaluate(() => [[...document.querySelectorAll('.ctStrip>.ctSw')].map(e => getComputedStyle(e).backgroundColor).join('|'), __T.hist.length]), top = () => p.evaluate(() => Math.round(document.querySelector('.panels').scrollTop));
  const drag = async ([x, y], dx, dy) => { const t = (type, L) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: L }); await t('touchStart', [{ x, y }]); if (dx || dy) for (let i = 1; i <= 10; i++) { await t('touchMove', [{ x: x + dx * i / 10, y: y + dy * i / 10 }]); await p.waitForTimeout(16); } await t('touchEnd', []); await p.waitForTimeout(800); };
  const s0 = await state(), past = async (q, fx, fy) => { const at = await see(q, fx, fy), t0 = await top(); await drag(at, 3, -110); assert.deepEqual(await state(), s0, `${q} ${fx} ${fy} changes nothing`); assert.ok(await top() > t0 + 30, `${q} ${fx} ${fy} scrolls: ${t0} to ${await top()}`); };
  for (const [x, y] of [[.04, .4], [.25, .6], [.5, .85], [.78, .55]]) await past('.dnCrop', x, y);
  await p.locator('.dnSteps button').nth(1).tap(); await past('.dnRail', .4, .5);
  /* a tap on the icing sends the chosen colour there, in one step */
  await drag(await see('.dnCrop', .5, .8), 0, 0); const s1 = await state(); assert.notEqual(s1[0], s0[0]); assert.equal(s1[1], s0[1] + 1);
  /* it now lies there: from it, a finger drags it, up the page too, and the page stays */
  const at = await see('.dnCrop', .5, .8), t0 = await top(); await drag(at, 70, -45); const s2 = await state(); assert.notEqual(s2[0], s1[0]); assert.equal(s2[1], s1[1] + 1); assert.equal(await top(), t0);
  await drag(await see('.dnRail', .4, .5), 90, 3); const s3 = await state(); assert.notEqual(s3[0], s2[0]); assert.equal(s3[1], s2[1] + 1);
  /* the wheel */
  await p.locator('.dnSwap').tap(); await p.waitForTimeout(500);
  for (const [q, x, y] of [['.ctOrb', .3, .3], ['.ctLad', .3, .93]]) { const a = await see(q, x, y), b = await state(), t = await top(); await drag(a, 3, -100); assert.deepEqual(await state(), b, q); assert.ok(await top() > t + 30, q + ' scrolls'); await drag(await see(q, x, y), 0, 0); assert.notEqual((await state())[0], b[0], q + ' takes a tap'); }
  assert.deepEqual(p.errors, []); await p.context().close();
});
