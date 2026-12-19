const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync("index.html","utf8").replace(
  "window.appActions = {","window.refs={PLAN,aerobicRefs,sourceData,bindCitation,bibliography};window.appActions = {");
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
    const register=require("node:fs").readFileSync("docs/fonti-esercizi.md","utf8");
    const counts=await page.evaluate(register=>{
      const rows=register.split("\n");
      const used=new Set();
      const {PLAN,aerobicRefs,sourceData,bindCitation,bibliography}=refs;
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
        const [type,note]=sourceData(v.id);
        const label={K:"Biomeccanica",P:"Protocollo",D:"Protocollo adattato",A:"Gesto affine"}[type];
        const citations=links.map((a,i)=>{
          const [author,title]=bibliography[ids[i]];
          used.add(String(ids[i]));
          if(a.querySelector("small").textContent!==title||!a.textContent.startsWith(author))throw Error(v.id+" autore o titolo");
          return "["+author+"]("+a.href+")";
        });
        const row=[dialog.querySelector("h2").textContent,label,note,citations.join(", ")].join(" | ");
        if(rows.filter(r=>r===row).length!==1)throw Error(v.id+" registro "+row);
        dialog.close();
      }
      if(Object.keys(bibliography).some(k=>!used.has(k)))throw Error("Riferimento inutilizzato");
      return [all.length,new Set(all.map(v=>v.id)).size,extra.length];
    },register);
    assert.deepEqual(counts,[67,54,4]);
    assert.deepEqual(errors,[]);
    console.log("OK · fonti per 67 voci, 54 movimenti, riscaldamento e 3 attività aerobiche");
  } finally {await browser.close()}
})();
