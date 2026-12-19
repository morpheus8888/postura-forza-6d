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
    const body=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8").replace("window.appActions = {","Object.assign(window,{readBackup,STORE_KEY,catalog,personalDay,PLAN,warmPlan,plannedMinutes,cardioPlan,p,spec,tickPlayer});window.appActions = {");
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
    await click("#screen");await click("#sound");
    await page.reload();
    assert(await page.evaluate(()=>p.active));
    assert(await page.evaluate(()=>p.simple&&p.muted&&p.phase==="WORK"));
    assert(await page.isVisible("#dial"));
    await click("#guided");assert(await page.isVisible("#stageSection"));
    await click("#stop");await click("#modalOk");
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
    await page.evaluate(()=>{
      appActions.jumpDay(2);
      window.spokenText=[];
      Object.defineProperty(window,"speechSynthesis",{value:{cancel(){},speak(u){spokenText.push(u.text)}}});
      appActions.play();appActions.skip();
    });
    await page.selectOption("#cue select","m22");
    assert.equal(await page.evaluate(()=>spec().variant.id),"m22");
    await page.evaluate(()=>{
      for(let i=0;i<16&&p.phase!=="REST_EX";i++)appActions.skip();
    });
    assert.match(await page.evaluate(()=>spokenText.at(-1)),/Puoi cambiare variante/);
    assert(await page.isVisible("#sheetVariant"));
    const animation=selector=>page.locator(selector).evaluate(node=>getComputedStyle(node).animationName);
    assert.equal(await animation("#sheetVariant"),"none");
    await page.emulateMedia({reducedMotion:"no-preference"});
    assert.equal(await animation("#sheetVariant"),"changePulse");
    assert.equal(await animation("#mode"),"changeLabel");
    await page.fill("#weight","17");
    await page.selectOption("#sheetVariant","m11");
    assert.equal(await page.inputValue("#weight"),"17");
    assert.equal(await page.inputValue("#coachVariant"),"m11");
    assert.match(await page.innerText("#move"),/Pulley/);
    await click("#later");
    assert.equal(await animation("#coachVariant"),"changePulse");
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.selectOption("#cue select","m11");
    assert.match(await page.innerText("#move"),/Pulley/);
    await page.selectOption("#cue select","m10");
    await click("#next");
    assert(await page.evaluate(()=>p.phase==="READY"&&spokenText.at(-1).includes("47 gradi")));
    await click("#stop");await click("#modalOk");
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("tyger.live")),null);
    for(const id of ["m93","m103","m96","m19","m84","m89"]){
      const sequence=await page.evaluate(id=>{
        appActions.jumpDay(id==="m89"?4:["m19","m84"].includes(id)?2:5);appActions.play();appActions.skip();
        p.exIdx=p.dayObj.exercises.findIndex(e=>e.variants.some(v=>v.id===id));
        appActions.liveVariant(id);
        const phases=[];
        for(let i=0;i<6;i++){
          const text=document.querySelector("#details").textContent;
          phases.push([p.phase,text.split(" · ").at(-1)]);
          if(p.phase==="WORK"&&!spokenText.at(-1).includes(p.side?"Sinistra":"Destra"))throw Error("voce "+id);
          if(i!==5)appActions.skip();
        }
        return phases;
      },id);
      assert.deepEqual(sequence,[["READY","Destra"],["WORK","Destra"],["SIDE","Sinistra"],["WORK","Sinistra"],["REST_SET","Destra"],["WORK","Destra"]]);
      await click("#stop");await click("#modalOk");
    }
    const descent=await page.evaluate(()=>{
      appActions.jumpDay(5);appActions.play();appActions.skip();
      p.exIdx=p.dayObj.exercises.findIndex(e=>e.variants.some(v=>v.id==="m93"));
      appActions.liveVariant("m93");appActions.skip();
      if(spec().variant.id!=="m93"||p.period!==5||p.phase!=="WORK")throw Error("step");
      spokenText.length=0;
      return [2.25,2.50,2.61,2.80,3.2].map(t=>{
        p.time=t;p.prev=performance.now();tickPlayer();
        return spokenText.filter(s=>s==="Scendi").length;
      });
    });
    assert.deepEqual(descent,[0,0,1,1,1]);
    await click("#stop");await click("#modalOk");
    const cues=await page.evaluate(()=>{
      appActions.jumpDay(5);appActions.play();appActions.skip();
      p.exIdx=p.dayObj.exercises.findIndex(e=>e.variants.some(v=>v.id==="m94"));
      appActions.liveVariant("m94");appActions.skip();
      if(spec().variant.id!=="m94"||p.period!==4||p.phase!=="WORK")throw Error("goblet");
      spokenText.length=0;
      return [1.4,1.5,1.9,2.5].map(t=>{
        p.time=t;p.prev=performance.now();tickPlayer();
        return spokenText.filter(s=>s==="Spingi").length;
      });
    });
    assert.deepEqual(cues,[0,1,1,1]);
    await click("#stop");await click("#modalOk");
    await click("#audioSetup");
    assert(await page.locator("#voiceCard").isVisible());
    await page.getByText("Attiva la mia scheda").click();
    await page.evaluate(()=>appActions.jumpDay(7));
    assert.equal(await page.locator(".stepIndex").count(),2);
    await click("#planShortcut");
    for(let i=0;i<10;i++)await page.locator(".addMove:enabled").first().click();
    assert.equal(await page.innerText("#buildCount"),"12 esercizi");
    await click("#activatePlan");
    await page.reload();
    await page.evaluate(()=>appActions.jumpDay(7));
    assert.equal(await page.locator(".stepIndex").count(),12);
    assert.equal(await page.locator(".stepIndex").nth(9).innerText(),"10");
    await page.evaluate(()=>{
      appActions.previewEx(11);appActions.selectWeek(2);
      const backup=readBackup(localStorage.getItem(STORE_KEY));
      if(backup.previewExIdx!==11||backup.personal[6].length!==12)throw Error("long backup");
      appActions.play();appActions.skip();
      for(let i=0;i<11;i++)appActions.skipExercise();
      if(p.exIdx!==11||p.phase!=="READY")throw Error("last exercise");
      appActions.skipExercise();
      if(p.phase!=="CARDIO")throw Error("cardio");
    });
    await page.reload();
    assert(await page.evaluate(()=>p.active));
    await click("#stop");await click("#modalOk");
    await click("#nav-impostazioni");
    assert.equal(await page.locator("#mainView > :last-child #releaseStatus").count(),1);
    assert.deepEqual(errors,[]);
    console.log("OK · editor, 54 movimenti × 4 settimane, domenica, avvio, backup e ripristino programma");
  }finally{await browser.close()}
})()
