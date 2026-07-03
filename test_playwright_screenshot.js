const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log(`[Browser ${msg.type().toUpperCase()}] ${msg.text()}`);
  });

  page.on('pageerror', error => {
    console.log(`[Browser PAGE ERROR] ${error.message}`);
    console.log(error.stack);
  });

  page.on('requestfailed', request => {
    console.log(`[Browser REQUEST FAILED] ${request.url()} - ${request.failure()?.errorText}`);
  });

  console.log("Navigating to http://127.0.0.1:8000 ...");
  await page.goto('http://127.0.0.1:8000', { waitUntil: 'load', timeout: 30000 });
  
  const rootContent = await page.evaluate(() => document.getElementById('root').innerHTML);
  console.log("Root content length:", rootContent.length);
  
  if (rootContent.length < 50) {
      console.log("Root content:", rootContent);
  }
  
  await page.screenshot({ path: 'screenshot.png' });
  console.log("Screenshot saved to screenshot.png");

  await browser.close();
})();
