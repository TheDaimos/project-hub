const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:1000}});
    const errors = [], external = [], failed = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if(r.status() >= 400) failed.push(r.status()+' '+r.url()); });
    await page.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.protocol === 'http:' && u.hostname === '127.0.0.1') return route.continue();
      if (['data:','blob:','about:'].includes(u.protocol)) return route.continue();
      external.push(u.href); return route.abort();
    });
    const origin='http://127.0.0.1:8765';
    await page.goto(origin+'/');
    const card=page.locator('article.project-card').filter({hasText:'Weather Station Premium'});
    assert.equal(await card.locator('a.action--page').getAttribute('href'),'weather-station-premium/');
    await page.goto(origin+'/weather-station-premium/');
    await page.locator('.hero-visual img').evaluate(img=>img.decode());
    assert.equal(await page.locator('.hero-visual img').evaluate(img=>img.naturalWidth),1024);
    assert.equal(await page.locator('#demo-mount iframe').count(),0);
    await page.locator('[data-set-lang=en]').click();
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await page.locator('[data-set-lang=de]').click();
    await page.locator('#demo-toggle').click();
    const iframe=await page.locator('#demo-mount iframe').elementHandle();
    assert(iframe);
    const frame=await iframe.contentFrame();
    await frame.waitForFunction(()=>window.demoCard?.shadowRoot && window.nativeDemo?.simulated===true,{},{timeout:30000});
    assert.equal(await frame.locator('weather-station-premium').count(),1);
    await frame.locator('#weathertest').click();
    assert.match(await frame.locator('#weathertest').textContent(),/Regen/);
    const oldWind=await frame.evaluate(()=>window.demoHass.states['sensor.demo_wind_direction'].state);
    await frame.locator('#windtest').click();
    assert.notEqual(await frame.evaluate(()=>window.demoHass.states['sensor.demo_wind_direction'].state),oldWind);
    await frame.locator('#solartest').click();
    assert.match(await frame.locator('#solartest').textContent(),/2.000/);
    await page.locator('#demo-toggle').click();
    assert.equal(await page.locator('#demo-mount iframe').count(),0);
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'mobile horizontal overflow');
    assert.deepEqual(errors,[],'browser errors');
    assert.deepEqual(failed,[],'missing resources');
    assert.deepEqual(external,[],'unexpected external requests');
    console.log('PASS: hub link, original emblem, language, on-demand iframe, simulated weather/wind/light, mobile width and local-only resources');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
