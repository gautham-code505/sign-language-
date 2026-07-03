const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      console.log(`[Browser ${msg.type().toUpperCase()}] ${msg.text()}`);
    }
  });

  page.on('pageerror', error => {
    console.log(`[Browser PAGE ERROR] ${error.message}`);
    console.log(error.stack);
  });

  page.on('requestfailed', request => {
    console.log(`[Browser REQUEST FAILED] ${request.url()} - ${request.failure().errorText}`);
  });

  console.log("Navigating to http://127.0.0.1:8000 ...");
  await page.goto('http://127.0.0.1:8000', { waitUntil: 'networkidle' });
  
  const rootContent = await page.evaluate(() => document.getElementById('root').innerHTML);
  console.log("Root content length:", rootContent.length);

  await browser.close();
})();
