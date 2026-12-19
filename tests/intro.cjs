// Run against a local static server with CHROMIUM set to the browser binary.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,
    args:["--enable-unsafe-swiftshader"]});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.addInitScript(()=>{
      window.marks={};
      new MutationObserver(()=>{
        const intro=document.querySelector("#tygerIntro");
        if(intro){
          marks.start??=performance.now();
          if(intro.querySelector("canvas")){
            const video=intro.querySelector("video");
            marks.atEnd??=video.ended && Math.abs(video.duration-video.currentTime)<.001;
            marks.morph??=performance.now();
            if(intro.querySelector("canvas[data-settled]"))marks.settled??=performance.now();
          }
          else if(marks.morph)marks.logo??=performance.now();
        }else if(marks.start)marks.end??=performance.now();
      }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:["data-settled"]});
    });
    await page.goto(process.argv[2]||"http://127.0.0.1:8397/",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>marks.end);
    const {start,morph,logo,end,atEnd,settled}=await page.evaluate(()=>marks);
    console.log("Intro in ms", {video:morph-start,transition:logo-morph,logo:end-logo,total:end-start});
    assert.equal(atEnd,true,"La trasformazione deve partire dal fotogramma finale");
    assert(settled>morph&&settled<logo,"Il logo deve raggiungere la posa definitiva prima dello scambio");
    assert(morph>start&&logo>morph&&end-logo>500&&end-start<6000);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#tygerIntro").click();
    assert.equal(await page.locator("#tygerIntro").count(),0);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.reload({waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#tygerIntro").count(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})()
