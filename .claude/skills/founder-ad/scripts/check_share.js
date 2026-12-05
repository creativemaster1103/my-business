const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2], shot = process.argv[3];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const failed = [], hosts = new Set();
  page.on('requestfailed', r => failed.push(`${r.failure()?.errorText} ${new URL(r.url()).host}`));
  page.on('request', r => { try { hosts.add(new URL(r.url()).host) } catch {} });
  let status = null;
  try { const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }); status = resp && resp.status(); }
  catch (e) { console.log('goto error:', e.message.split('\n')[0]); }
  await page.waitForTimeout(3000);
  console.log('status:', status);
  console.log('final url:', page.url());
  console.log('title:', await page.title());
  const text = (await page.innerText('body').catch(() => '')).replace(/\s+/g, ' ').slice(0, 900);
  console.log('body text:', text);
  console.log('has <video>:', await page.locator('video').count(), '| login form:', await page.locator('input[type=password]').count());
  console.log('hosts requested:', [...hosts].join(', '));
  console.log('failed requests:', [...new Set(failed)].slice(0, 15).join(' | ') || 'none');
  await page.screenshot({ path: shot, fullPage: false });
  await browser.close();
})();
