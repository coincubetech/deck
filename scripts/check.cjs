const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check(page) {
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push(r.url()));
  const url = pathToFileURL(resolve('index.html')).href;
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const file of ['index.html', 'deck.css', 'deck.js', 'assets/ember.js']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /artwork\/|\b(?:samurai|kage|tenshu|sumi-e)\b/i);
  }
  const ids = await page.locator('section').evaluateAll(nodes => nodes.map(n => n.id));
  assert.equal(new Set(ids).size, 16);
  const active = async id => {
    await page.waitForSelector('#' + id + ':visible', { timeout: 2000 });
    assert.equal(await page.locator('#counter').innerText(),
      String(ids.indexOf(id) + 1).padStart(2, '0') + ' / 16');
  };
  await active('cover');
  const cube = page.locator('#hero-cube-toggle');
  await cube.click();
  assert.match(await cube.getAttribute('aria-label'), /Play/);
  await cube.click();
  await cube.blur();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.waitForSelector('#hero-cube-toggle:disabled');
  for (const [key, id] of Object.entries({
    ArrowRight: 'problem', Space: 'solution', PageUp: 'problem',
    PageDown: 'solution', ArrowLeft: 'problem', End: 'contact', Home: 'cover'
  })) {
    await page.keyboard.press(key);
    await active(id);
  }
  for (const id of ids.slice(1)) {
    await page.locator('#next').click();
    await active(id);
  }
  await page.goto(url + '#vault');
  await active('vault');
  const [popup] = await Promise.all([page.context().waitForEvent('page', { timeout: 3500 }), page.click('#vault figure a')]);
  await popup.waitForLoadState();
  assert.match(popup.url(), /vault\.webp$/);
  await popup.close();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#prev').tap();
  await active('mobile');
  await page.touchscreen.tap(35, 100);
  await active('desktop');
  for (const [type, clientX] of [['touchstart', 320], ['touchend', 50]]) {
    const points = [{ identifier: 1, clientX, clientY: 210 }];
    await page.dispatchEvent('#deck', type, { touches: type === 'touchend' ? [] : points, changedTouches: points });
  }
  await active('mobile');
  assert.deepEqual(await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(n => n.id);
    const refs = [...document.querySelectorAll('[aria-labelledby],[aria-controls],a[href^="#"]')]
      .map(n => n.getAttribute('aria-labelledby') || n.getAttribute('aria-controls') || n.hash.slice(1));
    return [...refs.filter(id => !ids.includes(id)), ...ids.filter((id,i) => ids.indexOf(id) !== i),
      ...Array.from(document.images).filter(img => !img.naturalWidth).map(img => img.src)];
  }), []);
  const numbers = s => s.replaceAll(',', '').match(/\d+/g).map(Number);
  const years = (await page.locator('.arr > div').evaluateAll(rows =>
    rows.map(row => Array.from(row.children, el => el.textContent).join(' ')))).map(numbers);
  assert.deepEqual(years, [[2027,500,25000,500,0],[2028,1650,255000,500,1150],[2029,4500,825000,500,4000]]);
  assert.match(await page.textContent('#plans'), /first 500 paying households/);
  assert.match(await page.textContent('#outlook'), /\$21,250 a month/);
  assert.doesNotMatch(await page.textContent('#deck'), /demo (wallet|balances|account)/i);
  for (const file of ['assets/ember.svg', 'assets/icon.svg']) {
    assert.match(readFileSync(file, 'utf8'), /clip-path="url\(#cc-light-block\)"/);
  }
  for (const id of ['desktop', 'mobile', 'vault', 'spark']) {
    await page.goto(url + '#' + id);
    await active(id);
    const offset = await page.locator('#' + id + ' figure').evaluate(figure => {
      const images = [...figure.querySelectorAll('img')].map(img => img.getBoundingClientRect());
      const range = document.createRange();
      range.selectNodeContents(figure.querySelector('figcaption'));
      const label = range.getBoundingClientRect();
      return (label.left + label.right - images[0].left - images.at(-1).right) / 2;
    });
    assert.ok(Math.abs(offset) < 1, id + ' caption offset ' + offset);
  }
  assert.equal(await page.locator('#contact img').count(), 0);
  const bars = await page.locator('.arr i').evaluateAll(nodes => nodes.map(n =>
    ['--width', '--founding'].map(prop => parseFloat(n.style.getPropertyValue(prop)))));
  for (const [i, [,total,arr,early,standard]] of years.entries()) {
    assert.ok(Math.abs(bars[i][0] - 100 * arr / years.at(-1)[2]) < 0.00001);
    assert.ok(Math.abs(bars[i][1] - 100 * early * 50 / arr) < 0.00001);
    assert.equal(early + standard, total);
    assert.equal(early * 50 + standard * 200, arr);
  }
  assert.match(await page.textContent('#round-title'), /\$400K/);
  const funds = (await page.locator('.funds > div').allTextContents()).map(numbers);
  assert.deepEqual(funds.map(row => row[0]), [35,25,15,15,10]);
  for (const [percent, dollars] of funds) assert.equal(percent * 4000, dollars);
  assert.deepEqual([0,1].map(i => funds.reduce((sum,row) => sum + row[i], 0)), [100,400000]);
  for (const file of ['index.html','deck.js','deck.css','assets/ember.js','README.md']) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /\b(?:pro|legacy|business plan|marketplace)\b|valuation cap|minimum close|\bSAFE\b(?! center)|\$(?:[35]00(?:k|,000)|3m|2\.7m|27k|50k)\b/i);
  }
  await page.addStyleTag({ content: 'html { font-size: 125% }' });
  for (const [width, height] of [[1366,768],[960,540],[390,844],[844,390],[320,640]]) {
    await page.setViewportSize({ width, height });
    for (const id of ids) {
      await page.goto(url + '#' + id);
      await active(id);
      const overflow = await page.locator('#' + id).evaluate(s =>
        Math.max(document.body.scrollWidth - innerWidth, s.scrollWidth - s.clientWidth));
      assert.ok(overflow <= 1, id + ' at ' + width + ' overflows by ' + overflow);
    }
  }
  assert.deepEqual(errors, []);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    await check(await browser.newPage({ hasTouch: true }));
    console.log('Deck checks passed');
  } finally {
    await browser.close();
  }
})();
