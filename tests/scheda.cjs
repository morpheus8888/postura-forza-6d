const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {
    const page=await browser.newPage({viewport:{width:360,height:780},reducedMotion:"reduce"});
    page.setDefaultTimeout(4000);
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    const body=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8").replace("window.appActions = {","Object.assign(window,{readBackup,STORE_KEY,catalog,personalDay,PLAN,warmPlan,plannedMinutes,cardioPlan,p,spec});window.appActions = {");
    await page.route("**/*",route=>route.request().url()==="http://localhost/"?
      route.fulfill({contentType:"text/html",body}):route.abort());
    await page.goto("http://localhost/");
    const click=selector=>page.locator(selector).click();
    await click("#nav-impostazioni");
    await page.getByText("Crea scheda da zero").click();
    await click("#buildDays button:last-child");
    assert.equal(await page.locator(".addMove").count(),54);
    await page.fill("#buildSearch","goblet");
    await page.locator(".addMove").first().click();
    await page.fill("#buildSearch","hammer");
    await page.locator(".addMove").first().click();
    await page.locator('[aria-label^="Sposta su"]').last().click();
    assert.match(await page.locator("#buildList span").first().innerText(),/hammer/i);
    if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
    await click("#activatePlan");
    assert.equal(await page.locator(".stepIndex").count(),2);
    await page.reload();
    await page.evaluate(()=>appActions.selectDay(7));
    assert.equal(await page.locator(".stepIndex").count(),2);
    await page.evaluate(()=>{
      const data=readBackup(localStorage.getItem(STORE_KEY));
      if(!data.custom||data.personal[6].length!==2)throw Error("backup");
      for(const id of catalog.keys())for(let week=1;week<=4;week++){
        const d=personalDay(PLAN[6],[id]);
        if(warmPlan(d,week).length!==4||!plannedMinutes(d,week)||!cardioPlan(d,week))throw Error(id);
      }
      appActions.play();
      if(!p.active||p.dayObj.exercises.length!==2)throw Error("Sunday");
      appActions.skip();appActions.skip();
      if(!/hammer/i.test(spec().variant.name))throw Error("order");
    });
    await page.reload();
    await page.evaluate(()=>appActions.selectDay(1));
    await page.getByText("Prossima seduta · Dom").click();
    await click("#planShortcut");
    await page.locator('[aria-label^="Rimuovi"]').first().click();
    await click("#builder header button[aria-label]");
    assert.equal(await page.locator(".stepIndex").count(),2);
    await click("#nav-impostazioni");
    await page.getByText("Torna al programma TygerGym").click();
    await page.evaluate(()=>appActions.jumpDay(1));
    assert.equal(await page.locator(".stepIndex").count(),6);
    await click("#audioSetup");
    assert(await page.locator("#voiceCard").isVisible());
    await page.getByText("Attiva la mia scheda").click();
    await page.evaluate(()=>appActions.jumpDay(7));
    assert.equal(await page.locator(".stepIndex").count(),2);
    assert.deepEqual(errors,[]);
    console.log("OK · editor, 54 movimenti × 4 settimane, domenica, avvio, backup e ripristino programma");
  }finally{await browser.close()}
})()
