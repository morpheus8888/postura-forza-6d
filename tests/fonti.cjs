const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync("index.html","utf8").replace(
  "window.appActions = {","window.refs={PLAN,aerobicRefs,sourceData,bindCitation};window.appActions = {");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try {
    const page=await browser.newPage({viewport:{width:360,height:800}});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/*",route=>route.request().url()==="http://localhost/"?
      route.fulfill({contentType:"text/html",body:html}):route.abort());
    await page.goto("http://localhost/");
    await page.evaluate(()=>{appActions.selectDay(2);appActions.play();appActions.skip();appActions.liveVariant("m22");appActions.pause60()});
    await page.click("#citeMove");
    assert.match(await page.innerText("#studyTitle"),/Lat Machine/);
    const counts=await page.evaluate(()=>{
      const {PLAN,aerobicRefs,sourceData,bindCitation}=refs;
      const all=PLAN.flatMap(d=>d.exercises.flatMap(e=>e.variants));
      const extra=Object.keys(aerobicRefs).map(id=>({id,name:id}));
      const dialog=document.querySelector("#research");
      dialog.close();
      for(const v of [...all,...extra]){
        bindCitation(v);
        document.querySelector("#citeMove").click();
        const links=[...dialog.querySelectorAll("a.study")];
        const ids=sourceData(v.id).slice(2);
        if(!dialog.open||(!aerobicRefs[v.id]&&dialog.querySelector("h2").textContent!==v.name)||
          !ids.length||links.length!==ids.length||links.some((a,i)=>!a.href.includes(ids[i])||
          !/\(\d{4}\)/.test(a.textContent)||!a.querySelector("small").textContent))throw Error(v.id);
        dialog.close();
      }
      return [all.length,new Set(all.map(v=>v.id)).size,extra.length];
    });
    assert.deepEqual(counts,[67,54,4]);
    assert.deepEqual(errors,[]);
    console.log("OK · fonti per 67 voci, 54 movimenti, riscaldamento e 3 attività aerobiche");
  } finally {await browser.close()}
})();
