// Drive the try page like a visitor: make account, pick example N, check, wait, print result card text.
const puppeteer = require('puppeteer');
(async () => {
  const [url, ex, shot] = process.argv.slice(2);
  const b = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', `--proxy-server=${process.env.https_proxy}`, '--proxy-bypass-list=localhost;127.0.0.1'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1200, height: 900 });
  p.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text().slice(0, 200)); });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await p.click('#btn-acct');
  await p.waitForFunction(() => document.querySelector('#btn-acct').textContent.includes('ready') || !document.querySelector('#acct-error').hidden, { timeout: 60000 });
  console.log('account:', await p.$eval('#addr', (e) => e.textContent), await p.$eval('#bal', (e) => e.textContent), await p.$eval('#acct-error', (e) => e.textContent));
  const btns = await p.$$('#examples button'); await btns[Number(ex)].click();
  await p.click('#btn-check');
  await p.waitForFunction(() => document.querySelector('#result').textContent.length > 0 || /refused|did not|Nothing|not confirm|Not finished/.test(document.querySelector('#life-note').textContent) || !document.querySelector('#form-error').hidden, { timeout: 600000 });
  console.log('note:', await p.$eval('#life-note', (e) => e.textContent), '|', await p.$eval('#life-votes', (e) => e.textContent), '|', await p.$eval('#form-error', (e) => e.textContent));
  console.log('result:', (await p.$eval('#result', (e) => e.innerText)).slice(0, 900));
  if (shot) { await p.screenshot({ path: shot, fullPage: true }); }
  await b.close();
})().catch((e) => { console.log('E2E error', e.message); process.exit(1); });
