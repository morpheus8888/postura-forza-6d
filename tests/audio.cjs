// Decode every Italian cue without relying on an installed system voice.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const fs=require("node:fs");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try{
    const page=await browser.newPage({reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    const html=fs.readFileSync(__dirname+"/../index.html","utf8").replace("window.appActions = {",
      "window.audioTest={get keys(){return Object.keys(clips||{})}, decodeClip, get playing(){return sources.size}, get state(){return audioContext?.state}};window.appActions = {");
    await page.route("**/*",route=>{
      const url=route.request().url();
      if(url==="http://localhost/")return route.fulfill({contentType:"text/html",body:html});
      if(url.endsWith("coach-it-v23.json"))return route.fulfill({path:__dirname+"/../coach-it-v23.json"});
      return route.abort();
    });
    await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
    await page.goto("http://localhost/");
    await page.waitForFunction(()=>window.audioTest?.keys.length>0);
    await page.evaluate(()=>appActions.selectDay(2));
    await page.click("#screen");
    await page.click("#launch");
    await page.waitForFunction(()=>audioTest.state==="running"&&audioTest.playing>0);
    await page.click("#sound");
    assert.equal(await page.evaluate(()=>audioTest.playing),0);
    await page.click("#sound");
    await page.waitForFunction(()=>audioTest.playing>0);
    await page.click("#next");
    await page.click("#next");
    await page.waitForFunction(()=>audioTest.playing>0);
    assert(await page.isVisible("#dial"));
    await page.click("#guided");
    assert(await page.isVisible("#stageSection"));
    const total=await page.evaluate(async()=>{
      const keys=audioTest.keys;
      for(let i=0;i<keys.length;i+=8){
        await Promise.all(keys.slice(i,i+8).map(async key=>{
          const buffer=await audioTest.decodeClip(key);
          if(!buffer.getChannelData(0).some(x=>Math.abs(x)>.05))throw Error(key);
        }));
      }
      return keys.length;
    });
    assert.deepEqual(errors,[]);
    console.log("OK · voce senza sintesi di sistema, mute, ripresa e",total,"clip decodificate con segnale");
  }finally{await browser.close()}
})();
