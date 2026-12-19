const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync(__dirname+"/../index.html","utf8");
const clips=JSON.parse(fs.readFileSync(__dirname+"/../coach-it-v37.json","utf8"));
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const errors=new Set();
let count=0,longest=0;
function check(text,mode){
  const keys=player.clipKeys(text.replaceAll("°"," gradi"));
  if(!keys?.length){errors.add(text);return}
  if(mode==="READY"){
    const seconds=keys.reduce((sum,key)=>sum+Buffer.from(clips[key],"base64").length/6000,0);
    longest=Math.max(longest,seconds);
  }
  count++;
}
const player=vm.runInNewContext([
  cut("const WEEKS =","let VizEngine="),
  cut("const getExSpec =", "const fmt ="),
  cut("const exercises =","function setTempo("),
  cut("function prescription(","let audioContext"),
  cut("function clipKeys(","function decodeClip("),
  cut("function warmPlan(","function plannedMinutes("),
  cut("function moveName(","const remaining="),
  ";({p,state,PLAN,clipKeys,prepare,work,cardio,warmPlan,announceWarm})"
].join("\n"),{p:{},state:{variants:{}},clips,closeEntry(){},phase:(mode,seconds,text)=>check(text,mode),speakIT:check});
const {p,state,PLAN}=player;
for(let week=1;week<=4;week++)for(const day of PLAN.filter(d=>!d.isRest)){
  p.week=week;
  p.cIntervals=day.cardio.intervals;
  for(p.cIdx=0;p.cIdx<p.cIntervals.length;p.cIdx++)player.cardio();
  for(const ex of day.exercises)for(const variant of ex.variants){
    state.variants[ex.id]=variant.id;
    p.dayObj={...day,exercises:[ex]};p.exIdx=0;
    p.warm=player.warmPlan(p.dayObj,week);
    for(const step of p.warm){p.time=step.start;player.announceWarm()}
    for(const free of [false,true]){
      state.freePace=free;player.prepare();player.work();
    }
  }
}
console.log(count,"annunci, preparazione più lunga a velocità base",longest.toFixed(2));
assert.deepEqual([...errors],[]);
