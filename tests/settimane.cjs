// Exercise the four-week editor and player in a disposable browser profile.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try{
    const page=await browser.newPage({viewport:{width:360,height:780},reducedMotion:"reduce"});
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    const body=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8")
      .replace("window.appActions = {","Object.assign(window,{readBackup,STORE_KEY,getExSpec,scheduledDay,PLAN,p,spec,secondsToFinish,plannedMinutes,prescription,tempo,tickPlayer});window.appActions = {");
    await page.route("**/*",route=>route.request().url()==="http://localhost/"?
      route.fulfill({contentType:"text/html",body}):route.abort());
    await page.clock.setFixedTime(new Date("2026-12-14T12:00:00"));
    await page.goto("http://localhost/");
    const click=sel=>page.locator(sel).click();
    const day=n=>click("#buildDays button:nth-child("+n+")");
    const fill=(name,value)=>page.fill('#weekRows [name="'+name+'"]',String(value));
    const add=async term=>{
      await page.fill("#buildSearch",term);
      await page.locator(".addMove").first().click();
    };
    const weeks=()=>page.evaluate(()=>[1,2,3,4].map(w=>[1,2].map(d=>{
      const s=getExSpec(scheduledDay(d).exercises[0],w);
      return [s.sets,s.reps,s.intra];
    })));
    await page.evaluate(()=>appActions.selectWeek(2));
    await click("#planShortcut");
    for(const n of [2,1]){await day(n);await add("goblet")}
    await click("#activatePlan");
    const before=await weeks();
    await click("#planShortcut");await click(".editDose");
    await fill("sets2",5);await fill("reps2","12-8");await fill("intra2",75);
    await click("#weekForm .btn-primary");
    assert(await page.locator('#weekRows input:invalid').count());
    await fill("reps2","8–10");
    if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
    await click("#weekForm .btn-primary");
    await click("#activatePlan");
    const expected=structuredClone(before);
    expected[1][0]=[5,"8-10",75];
    assert.deepEqual(await weeks(),expected);
    await page.reload();
    assert.deepEqual(await weeks(),expected);
    assert.match(await page.locator(".exerciseLine").first().innerText(),/5 × 8-10.*01:15/);
    await click("#weekShortcut");
    assert.match(await page.locator(".todayPlan").innerText(),/5 × 8[-–]10/);
    const backup=await page.evaluate(()=>localStorage.getItem(STORE_KEY));
    await page.evaluate(()=>{
      const old=JSON.parse(localStorage.getItem(STORE_KEY));
      delete old.doses;
      if(Object.keys(readBackup(JSON.stringify(old)).doses).length)throw Error("legacy");
      const bad={...old,doses:{"1:m32":{2:{sets:-1}}}};
      let rejected=false;try{readBackup(JSON.stringify(bad))}catch{rejected=true}
      if(!rejected)throw Error("invalid backup");
      appActions.setTab("impostazioni");
      appActions.switchPlan(false);
    });
    assert.deepEqual((await weeks())[1][0],await page.evaluate(()=>{
      const s=getExSpec(PLAN[0].exercises[0],2);return [s.sets,s.reps,s.intra];
    }));
    await page.locator('input[accept=".json"]').setInputFiles({name:"backup.json",mimeType:"application/json",buffer:Buffer.from(backup)});
    await page.waitForFunction(()=>scheduledDay(1).exercises.length===1);
    assert.deepEqual(await weeks(),expected);
    await page.evaluate(()=>{
      appActions.jumpDay(1);appActions.play();
      const ex=scheduledDay(1).exercises[0],total=480+12+5*10*tempo(ex)+4*75+1200;
      if(Math.abs(secondsToFinish()-total)>1||plannedMinutes(scheduledDay(1),2)!==Math.ceil(total/60))throw Error("ETA");
      appActions.skip();appActions.skip();
      if(p.duration!==10*tempo(ex)||prescription().min!==8)throw Error("work");
      appActions.skip();
      if(p.phase!=="REST_SET"||p.duration!==75)throw Error("rest");
      for(let i=0;i<8;i++)appActions.skip();
      if(document.querySelector("#sets").value!=="5"||!document.querySelector("#resultTarget").textContent.includes("8-10"))throw Error("result");
    });
    await page.reload();
    assert(await page.evaluate(()=>p.active));
    assert.equal(await page.inputValue("#sets"),"5");
    await click("#later");
    await click("#stop");await click("#modalOk");await click("#planShortcut");await click(".editDose");
    await click('[data-reset="2"]');await click("#weekForm .btn-primary");
    await click("#activatePlan");assert.deepEqual(await weeks(),before);
    await click("#planShortcut");await add("suitcase");
    await page.locator(".editDose").last().click();
    assert.match(await page.locator("#weekUnits").innerText(),/per lato in secondi/);
    for(let i=1;i<=4;i++){
      await fill("sets"+i,i);await fill("reps"+i,20+i);await fill("intra"+i,0);
    }
    await click("#weekForm .btn-primary");
    await page.locator('[aria-label^="Sposta su"]').last().click();
    await click("#activatePlan");await page.reload();
    for(let w=1;w<=4;w++)assert.deepEqual((await weeks())[w-1][0],[w,(20+w)+"s/lato",0]);
    await page.evaluate(()=>{
      appActions.play();appActions.skip();appActions.skip();
      if(p.duration!==22)throw Error("timed");
      appActions.skip();if(p.phase!=="SIDE")throw Error("side");
      appActions.skip();appActions.skip();
      if(p.setIdx!==1||p.phase!=="WORK"||p.side!==0)throw Error("zero rest");
    });
    await page.reload();
    assert(await page.evaluate(()=>p.active));
    await click("#stop");await click("#modalOk");
    await click("#nav-impostazioni");
    await page.getByRole("button",{name:"Libero",exact:true}).click();
    await page.reload();
    await page.evaluate(()=>{
      if(!readBackup(localStorage.getItem(STORE_KEY)).freePace)throw Error("pace persistence");
      window.messages=[];
      Object.defineProperty(window,"speechSynthesis",{value:{cancel(){},speak(u){messages.push(u.text)}}});
      appActions.setTab("oggi");appActions.selectDay(1);appActions.play();
      appActions.skip();appActions.skip();
      const elapsed=()=>{p.prev=performance.now()-(p.duration+30)*1000;tickPlayer()};
      elapsed();
      if(p.phase!=="SIDE")throw Error("timed side must advance");
      elapsed();elapsed();
      if(p.phase!=="WORK"||p.setIdx!==1)throw Error("timed set");
      appActions.skipExercise();appActions.skip();
      const count=messages.length;
      elapsed();elapsed();
      if(p.phase!=="WORK"||p.setIdx!==0||messages.length!==count||!messages.at(-1).includes("Fine serie"))throw Error("manual hold");
      if(document.querySelector("#mode").textContent!=="Ritmo libero")throw Error("free label");
      appActions.pause60();appActions.pause60();
      appActions.skip();
      if(p.phase!=="REST_SET"||p.duration!==spec().intra)throw Error("manual rest");
      elapsed();
      if(p.phase!=="WORK"||p.setIdx!==1)throw Error("automatic resume");
    });
    await page.reload();
    assert(await page.evaluate(()=>p.active));
    await click("#stop");await click("#modalOk");
    await page.evaluate(()=>{
      appActions.setTab("impostazioni");appActions.switchPlan(false);
      appActions.jumpDay(3);appActions.play();appActions.skipExercise();appActions.skip();
      if(document.querySelector("#next").textContent!=="Cambia lato")throw Error("side action");
      appActions.skip();
      if(p.phase!=="SIDE")throw Error("side break");
      appActions.skip();
      p.prev=performance.now()-999000;tickPlayer();
      if(p.phase!=="WORK"||p.side!==1)throw Error("manual left side");
      appActions.skip();
      if(p.phase!=="REST_SET")throw Error("manual side rest");
    });
    console.log("OK · ritmo libero, voce simulata, pausa, cambio lato, esercizi a tempo e recupero automatico");
    assert.deepEqual(errors,[]);
    console.log("OK · 4 settimane, isolamento, backup, intervalli, timer, stima, risultati, riordino, secondi per lato e recupero zero");
  }finally{await browser.close()}
})()
