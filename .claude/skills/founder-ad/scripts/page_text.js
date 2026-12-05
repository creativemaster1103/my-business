// Prints a page's visible text after its scripts run (prices on the landing pages are filled in by JS).
// Usage: node page_text.js <url> > out.txt
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
  await p.goto(process.argv[2], { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto:', e.message.split('\n')[0]));
  await p.waitForTimeout(3000);
  console.log((await p.innerText('body')).replace(/\n{2,}/g, '\n'));
  await b.close();
})();
