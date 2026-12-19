const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {chromium}=require("playwright-core");
const src=fs.readFileSync(__dirname+"/../index.html","utf8").replace("window.appActions = {",
 "window.bg={p, tickPlayer, rhythm, syncNotice, syncMedia, get ctx(){return audioContext},get clips(){return clips}};window.appActions = {");
async function worker(){
  const handlers={},notices=[],messages=[],opened=[];
  const owner={url:"https://example.test/gym/",id:"tab",postMessage:m=>messages.push(m),focus(){this.focused=true}};
  let alive=true,buttons=true;
  const self={registration:{scope:owner.url,
    async getNotifications(){return notices},
    async showNotification(title,options){
      if(!buttons&&options.actions)throw Error("unsupported");
      notices.splice(0,notices.length,{title,...options,close(){notices.length=0}});
    }},
    clients:{get:async id=>alive&&id===owner.id?owner:null,openWindow:url=>opened.push(url)},
    addEventListener:(type,fn)=>handlers[type]=fn};
  vm.runInNewContext(fs.readFileSync(__dirname+"/../sw.js","utf8"),{self,URL});
  const send=async(type,data)=>{
    let work;
    handlers[type]({source:owner,waitUntil:p=>work=p,...data});
    await work;
  };
  const data={type:"tyger-live",show:true,id:"case",title:"TygerGym",body:"serie"};
  await send("message",{data});
  assert.equal(notices[0].actions[0].action,"pause");
  await send("notificationclick",{notification:notices[0],action:"pause"});
  assert.equal(messages[0].action,"pause");
  assert.equal(messages[0].id,"case");
  await send("notificationclick",{notification:notices[0]});
  assert(owner.focused);
  buttons=false;
  await send("message",{data});
  assert(!notices[0].actions);
  alive=false;
  await send("notificationclick",{notification:notices[0]});
  assert.equal(opened[0],owner.url+"#resume=case");
  await Promise.all([send("message",{data}),send("message",{data:{...data,show:false}})]);
  assert.equal(notices.length,0);
}
(async()=>{
  await worker();
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try{
    const context=await browser.newContext({reducedMotion:"reduce"});
    const errors=[];
    context.on("page",page=>page.on("pageerror",err=>errors.push(err.message)));
    await context.route("**/*",route=>{
      const url=route.request().url();
      if(url==="http://localhost/")return route.fulfill({contentType:"text/html",body:src});
      if(url.endsWith("coach-it-v39.json"))return route.fulfill({path:__dirname+"/../coach-it-v39.json"});
      return route.abort();
    });
    await context.addInitScript(()=>{
      window.sent=[];window.actions={};
      Object.defineProperty(navigator,"audioSession",{value:{type:"auto"}});
      const sw=new EventTarget();
      sw.ready=Promise.resolve({active:{postMessage:m=>sent.push(m)}});
      sw.register=async()=>{};
      Object.defineProperty(navigator,"serviceWorker",{value:sw});
      Object.defineProperty(navigator,"mediaSession",{value:{setActionHandler:(k,f)=>actions[k]=f}});
      Object.defineProperty(window,"Notification",{value:{permission:"granted"}});
      window.hide=value=>{
        Object.defineProperty(document,"hidden",{value,configurable:true});
        document.dispatchEvent(new Event("visibilitychange"));
      };
      window.command=(action,id=bg.p.liveId)=>sw.dispatchEvent(new MessageEvent("message",{data:{id,type:"tyger-live",action}}));
    });
    const page=await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto("http://localhost/");
    await page.waitForFunction(()=>window.bg?.clips);
    await page.evaluate(()=>appActions.selectDay(2));
    await page.click("#launch");
    await page.evaluate(()=>{appActions.skip();appActions.skip();clearInterval(bg.p.ticker);hide(true)});
    await page.waitForFunction(()=>bg.rhythm.size>2&&sent.at(-1)?.show);
    assert.equal(await page.evaluate(()=>navigator.audioSession.type),"playback");
    await page.evaluate(()=>appActions.toggleOpt("mixMusic"));
    assert(await page.evaluate(()=>navigator.audioSession.type==="ambient"&&!actions.pause&&!actions.play));
    await page.evaluate(()=>appActions.toggleOpt("mixMusic"));
    assert.match(await page.evaluate(()=>sent.at(-1).body),/Serie 1.*Fine fase alle/);
    assert(await page.evaluate(()=>{
      command("pause","other");if(bg.p.inManualPause)return false;
      command("pause");return bg.p.inManualPause&&!bg.rhythm.size;
    }));
    await page.evaluate(()=>command("resume"));
    await page.waitForFunction(()=>bg.rhythm.size>2);
    assert(await page.evaluate(()=>{command("mute");return bg.p.muted&&!bg.rhythm.size}));
    await page.evaluate(()=>{command("unmute");hide(false);actions.pause();actions.play()});
    assert(await page.evaluate(()=>!bg.p.inManualPause&&!bg.rhythm.size));
    assert(await page.evaluate(()=>{
      bg.p.wall=Date.now()-90000;bg.tickPlayer();
      return bg.p.interrupted&&bg.p.inManualPause&&bg.p.phase==="WORK"&&!bg.p.results.length;
    }));
    await page.evaluate(()=>{appActions.pause60();hide(true)});
    await page.waitForFunction(()=>bg.rhythm.size>2);
    await page.evaluate(()=>appActions.skip());
    await page.waitForFunction(()=>bg.p.phase==="REST_SET"&&bg.rhythm.size===3);
    await page.evaluate(()=>appActions.skip());
    await page.waitForFunction(()=>bg.p.phase==="WORK"&&bg.rhythm.size>2);
    const id=await page.evaluate(()=>bg.p.liveId);
    await page.close();
    const restored=await context.newPage();
    await restored.goto("http://localhost/#resume="+id);
    assert(await restored.evaluate(()=>bg.p.interrupted&&bg.p.inManualPause&&bg.p.phase==="WORK"));
    await restored.click("#pause");
    await restored.evaluate(()=>bg.ctx.suspend());
    await restored.waitForFunction(()=>bg.p.interrupted);
    await restored.click("#stop");await restored.click("#modalOk");
    assert(await restored.evaluate(()=>!localStorage.getItem("tyger.recovery")));
    assert.deepEqual(errors,[]);
    console.log("OK · notifica, comandi, fallback, ritmo programmato, interruzione, recupero da nuova scheda");
  }finally{await browser.close()}
})();
