const THREE = require("three"),
  fs = require("fs"),
  vm = require("vm");
const src = fs.readFileSync(
  require("path").join(__dirname, "..", "index.html"),
  "utf8",
);
const slice = (a, b) =>
  src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const p = { active: false };
const svg={};
const el=id=>({set textContent(value){svg[id+".text"]=value},setAttribute:(key,value)=>{svg[id+"."+key]=value}});
const [v, plan,refs] = vm.runInNewContext(
  slice("const PLAN =", "let VizEngine=") +
    slice("const _vA =", "engine.init();") +
    ";[engine,PLAN,motionRefs]",
  { THREE, p, el, document: { getElementById: () => null }, performance },
);
v.scene = new THREE.Scene();
v.renderer={domElement:{clientWidth:390,clientHeight:360}};
v.camera=new THREE.PerspectiveCamera(43,390/360,.05,50);
v.camera.position.set(2.84,1.56,-2.36);
v.camera.lookAt(0,1.04,.28);
v.camera.updateMatrixWorld();
v.propsGroup = new THREE.Group();
v.buildGymProps();
v.buildRig({ position: new THREE.Vector3(0, 0.89, 0) }, [], 1.78 / 6.58618);
v.animPlaying = false;
const pos = (k) =>
  v.bones["mixamorig" + k].getWorldPosition(new THREE.Vector3());
const assert = require("node:assert/strict");
const variants = plan.flatMap((d) => d.exercises.flatMap((e) => e.variants));
assert.equal(variants.length, 67);
const unique=new Set(variants.map(x=>x.id));
assert.equal(unique.size,54);
assert.deepEqual(new Set(Object.keys(refs)),unique);
const checked=new Set();
function check(x) {
  const ref=refs[x.id];
  assert(["K","P","A","D"].includes(ref[0])&&ref[1].length>20&&ref.slice(2).length,x.name);
  const traceBounds=new THREE.Box3();
  v.animPlaying=true;
  v.pathPoints=[];
  let drawn=false, maxFlexion=0, previousWheel;
  const cable=x.prop==="cable"||x.prop==="bandface";
  const firstHand=new THREE.Vector3();
  v.curVariant = x;
  v.updatePropsVisibility();
  const { name, anim } = x,
    prev = {},
    orient = {},
    fixed = new Map();
  const pin = (joint, point = pos(joint)) => {
    if (!fixed.has(joint)) fixed.set(joint, point);
    const drift = point.distanceTo(fixed.get(joint));
    assert(drift < 0.001, name + " " + joint + " drift " + drift);
  };
  const samples=["jump","approach","pogo"].includes(anim)?1000:400;
  for (let i = 0; i <= samples; i++) {
    v.animTime = (14.4 * i) / samples;
    v.animateRig(0);
    if(i%4===0){
      v.drawTrace();
      assert.equal(svg["trajectory.visibility"],"visible",name);
      assert.equal(svg["fullArc.d"].split(" L").length,65,name);
      for(const field of ["fullArc.d","axisGuide.d","jointMarks.d"])assert(!/NaN|Infinity/.test(svg[field]),name+" "+field);
      if(svg["tip.visibility"]==="visible"){
        assert(!/NaN|Infinity/.test(svg["tip.transform"]+svg["trail.d"]),name+" proiezione");
        const tip=v.pathPoints.at(-1).clone().project(v.camera);
        const [px,py]=svg["tip.transform"].match(/translate\(([^)]+)\)/)[1].split(" ").map(Number);
        assert(Math.abs(px-(1+tip.x)*195)<.01&&Math.abs(py-(1-tip.y)*180)<.01,name+" punta della freccia");
        drawn=true;
      }
    }
    traceBounds.expandByPoint(v.traceJoint().getWorldPosition(new THREE.Vector3()));
    if(["m85","m86","m50"].includes(x.id)){
      const pull=x.id!=="m50";
      pin("Hips");pin("Neck");
      const separation=pos("LeftHand").distanceTo(pos("RightHand"));
      if(pull)assert(separation>.148&&separation<(x.id==="m86"?2*pos("LeftArm").distanceTo(pos("LeftForeArm"))+pos("LeftArm").distanceTo(pos("RightArm"))+.001:.72),name+" separazione prese "+separation+" "+i);
      for(const side of ["Left","Right"]){
        const arm=pos(side+"ForeArm").sub(pos(side+"Arm"));
        const fore=pos(side+"Hand").sub(pos(side+"ForeArm"));
        const flexion=arm.angleTo(fore)*180/Math.PI;
        if(!i)assert(flexion<.1,name+" partenza");
        if(x.id!=="m86"&&i>0&&i<=81){
          // Independent readings at 20, 40, 60 and 80% of the pull.
          const j=[16,32,49,65].indexOf(i);
          if(j>=0){
            const target=(pull?[20,48,73,101]:[5,13,20,27])[j];
            assert(Math.abs(flexion-target)<2,name+" gomito "+i+" "+flexion);
            if(!pull)assert(Math.abs(Math.atan2(Math.abs(arm.x),-arm.y)*180/Math.PI-[16,35,53,71][j])<2,name+" apertura "+i);
          }
        }
        if(x.id==="m86"){
          assert(Math.abs(arm.y)<.001,name+" altezza gomito");
          assert(Math.abs(pos(side+"Foot").x-pos(side+"UpLeg").x)<.002,name+" appoggio");
          if(i===90){
            assert(Math.abs(flexion-90)<.2,name+" flessione finale");
            assert(Math.abs(pos(side+"Hand").y-pos("Neck").y-.146)<.06,name+" altezza presa");
          }
        }else if(i===90){
          // Zhu et al., Fig. 2. Compare the terminal values directly on
          // the posed segments, independently of the animation controls.
          const opening=Math.atan2(Math.abs(arm.x),-arm.y)*180/Math.PI;
          assert(Math.abs(arm.z)<.001,name+" piano finale");
          assert(Math.abs(opening-(pull?74:90))<.2,name+" apertura "+opening);
          assert(Math.abs(flexion-(pull?130:35))<.2,name+" flessione "+flexion);
        }
      }
    }
    if(x.id==="m19"||x.id==="m84"){
      pin("RightHand");
      assert.equal(v.guideSide(),"Left");
      if(x.id==="m19")assert(v.propRefs.dbL.visible&&!v.propRefs.dbR.visible);
      for(const side of ["Left"]){
        const arm=pos(side+"Hand").sub(pos(side+"Arm"));
        const elbow=pos(side+"ForeArm");
        assert(Math.abs(arm.z)<.001&&arm.y<.001,name+" piano frontale");
        assert(pos(side+"Arm").sub(elbow).angleTo(pos(side+"Hand").sub(elbow))>3.13,name+" gomito");
        if(i===(x.id==="m19"?108:90))assert(Math.abs(arm.y)<.002,name+" 90°");
        if(!i)assert(Math.abs(arm.x)<.002,name+" partenza");
      }
    }
    if(anim==="calf"){
      assert.equal(v.propRefs.balanceRail.visible,x.id==="m106");
      if(x.id==="m106"){
        const rail=v.propRefs.balanceRail.children[0].position;
        for(const side of ["Left","Right"]){
          const hand=pos(side+"Hand"),knee=pos(side+"Leg");
          assert(Math.hypot(hand.y-rail.y,hand.z-rail.z)<.001&&Math.abs(hand.x)<.39,name+" appoggio "+hand.toArray());
          assert(pos(side+"UpLeg").sub(knee).angleTo(pos(side+"Foot").sub(knee))>3.1,name+" estensione");
        }
        assert(Math.abs(pos("LeftFoot").distanceTo(pos("RightFoot"))-pos("LeftArm").distanceTo(pos("RightArm")))<.01,name+" larghezza");
      }
    }
    if(anim==="calfseat"){
      pin("Hips");pin("Neck");
      for(const side of ["Left","Right"]){
        const knee=pos(side+"Leg"),foot=pos(side+"Foot"),hip=pos(side+"UpLeg");
        const shin=foot.clone().sub(knee);
        const degrees=hip.clone().sub(knee).angleTo(shin)*180/Math.PI;
        assert(Math.abs(degrees-90)<6,name+" ginocchio "+degrees);
        assert(shin.angleTo(new THREE.Vector3(0,-1,0))*180/Math.PI<5,name+" tibia");
        const wrist=pos(side+"Hand"),rest=hip.lerp(knee,.52);
        assert(Math.abs(wrist.y-rest.y-.094)<.001,name+" polso");
        if(i===90)assert(foot.y>.115,name+" salita");
        if(i%200===0)assert(foot.y<.071,name+" ritorno");
      }
    }
    if(x.id==="m99"){
      const {bench,incBench,dbL,dbR}=v.propRefs;
      assert(bench.visible&&!incBench.visible&&dbL.visible&&dbR.visible);
      const pad=bench.children[0];
      bench.updateMatrixWorld(true);
      const bounds=new THREE.Box3().setFromObject(pad);
      assert(Math.abs(new THREE.Vector3(0,1,0).transformDirection(pad.matrixWorld).y-1)<1e-6);
      pin("Hips");pin("Neck");
      for(const side of ["Left","Right"]){
        pin(side+"Leg");
        const shoulder=pos(side+"Arm"),elbow=pos(side+"ForeArm"),hand=pos(side+"Hand");
        const arm=hand.clone().sub(shoulder);
        assert(Math.abs(arm.z)<.001,name+" piano di apertura");
        assert(Math.abs(arm.length()-shoulder.distanceTo(elbow)-elbow.distanceTo(hand))<.001);
        assert(Math.abs(hand.x)-.065>bounds.max.x&&hand.y>.065,name+" spazio manubri");
        if(!i)assert(arm.y<-.53&&Math.abs(arm.x)<.001,name+" verticale iniziale");
        if(i===(x.id==="m19"?108:90))assert(Math.abs(arm.y)<.001&&Math.abs(arm.x)>.53,name+" orizzontale finale");
      }
    }
    if(["m10","m105"].includes(x.id)){
      const [pad,,seat]=v.propRefs.incBench.children;
      assert(seat.visible&&Math.abs(pad.rotation.x*180/Math.PI+47)<.001,name+" panca");
      pin("Hips");pin("Neck");
      for(const side of ["Left","Right"]){
        pin(side+"Leg");
        const shoulder=pos(side+"Arm"),elbow=pos(side+"ForeArm"),hand=pos(side+"Hand");
        const arm=elbow.clone().sub(shoulder);
        const bend=arm.clone().negate().angleTo(hand.clone().sub(elbow))*180/Math.PI;
        if(!i)assert(bend>169,name+" estensione iniziale");
        if(x.id==="m10")assert(Math.abs(arm.x)<.04,name+" gomito vicino al busto");
        if(i===90&&x.id==="m105"){
          const angle=arm.angleTo(pos("Hips").sub(pos("Neck")))*180/Math.PI;
          assert(Math.abs(angle-90)<.5&&Math.abs(bend-90)<.5,name+" abduzione e gomito");
        }
        assert(Math.abs(hand.x)>(x.id==="m105"?.14:.065)+.17*pad.scale.x,name+" dischi e panca");
      }
    }
    if(anim==="roll"){
      for(const side of ["Left","Right"]){
        pin(side+"Leg");
        const a=pos(side+"Arm"),b=pos(side+"ForeArm"),c=pos(side+"Hand");
        const trunk=pos("Neck").sub(pos("Hips"));
        const thigh=pos(side+"Leg").sub(pos(side+"UpLeg"));
        const flexion=180-thigh.angleTo(trunk)*180/Math.PI;
        const shoulder=b.clone().sub(a).angleTo(trunk.negate())*180/Math.PI;
        if(i%200===0){
          if(x.id==="m83"){
            assert(Math.hypot(a.x-c.x,a.z-c.z)<.002,name+" braccia verticali");
            assert(Math.abs(shoulder-62)<1,name+" figura 1A");
          }else assert(Math.abs(flexion-90)<5&&Math.abs(shoulder-90)<2,name+" quadrupedia "+flexion+" "+shoulder);
        }
        if(i%200===110)assert(Math.abs(flexion)<5,name+" estensione "+flexion);
        assert(Math.abs(c.x-(x.id==="m83"?a.x:side==="Left"?.108:-.108))<.001,name+" presa");
        assert(Math.abs(c.y-.11)<.001,name+" asse della ruota");
        assert(a.clone().sub(b).angleTo(c.clone().sub(b))*180/Math.PI>175,name+" gomito");
        const angle=b.sub(a).angleTo(pos("Hips").sub(pos("Neck")))*180/Math.PI;
        maxFlexion=Math.max(angle,maxFlexion);
        assert(angle<(x.id==="m83"?91:151),name+" escursione");
      }
      const {bb,wheel}=v.propRefs;
      const axle=bb.position,phase=i%200;
      assert(v.traceJoint().getWorldPosition(new THREE.Vector3()).distanceTo(axle)<.001,name+" centro ruota");
      assert(v.pathPoints.at(-1).distanceTo(axle)<.001,name+" freccia sull’asse");
      assert(wheel.visible&&Math.abs(axle.y-wheel.geometry.parameters.radiusTop)<.001&&Math.abs(axle.x)<.001,name+" asse");
      if(previousWheel){
        const dz=axle.z-previousWheel.z;
        const spin=wheel.quaternion.clone().multiply(previousWheel.q.clone().invert());
        assert(Math.abs(dz-2*Math.atan2(spin.x,spin.w)*.11)<1e-5,name+" rotolamento");
        assert(phase>0&&phase<=103?dz>=-1e-6:dz<1e-6,name+" inversione "+phase);
      }
      previousWheel={z:axle.z,q:wheel.quaternion.clone()};
      if(phase===110)assert(axle.z>(x.id==="m83"?1.10:1.45),name+" avanzamento");
    }
    if(cable){
      checked.add(x.id);
      if(x.id!=="m23")for(const side of ["Left","Right"])pin(side+"Foot");
      const palm=pos("LeftHand"),elbow=pos("LeftForeArm");
      if(!i)firstHand.copy(palm);
      const {stations,bar,main}=v.cables;
      if(x.id==="m23"){
        assert(!v.propRefs.cableCol.visible&&v.propRefs.bb.visible&&v.assist.visible);
        pin("shaft",v.propRefs.bb.position.clone());
        assert(Math.abs(v.assist.children[0].position.y+.099-pos("LeftLeg").y)<.001);
        assert(Math.abs(v.assist.children[0].position.z-pos("LeftLeg").z)<.05);
        if(!i)assert(pos("LeftArm").distanceTo(palm)>.535,name+" estensione");
        if(i===90)assert(pos("Neck").y+.2*1.78/6.58618>v.propRefs.bb.position.y,name+" mento");
      }
      else{
        assert(v.propRefs.cableCol.visible);
        const end=(mesh,sign)=>new THREE.Vector3(0,sign*mesh.scale.y/2,0).applyQuaternion(mesh.quaternion).add(mesh.position);
        for(const [j,{line,handle,wheel,column,wrapped,feedLine,loops}] of stations.entries()){
          const h=pos(j?"RightHand":"LeftHand");
          assert(loops.every(loop=>loop.visible===(x.id==="m18"||x.id==="m89"&&!j)),name+" maniglia");
          const origin=wheel.position.clone().add(column.position);
          if(["m84","m89"].includes(x.id)&&j){
            assert(!handle.visible&&!column.visible&&!line.visible&&!wrapped.visible&&!feedLine.visible,name);
            continue;
          }
          assert(handle.visible,name);
          assert(h.distanceTo(handle.position)<1e-5,name+" impugnatura");
          if(bar.visible){
            assert(end(bar,j?1:-1).distanceTo(h)<1e-5,name+" barra");
            assert(end(main,1).distanceTo(bar.position)<1e-5,name+" gancio");
          }else{
            const attachment=x.id==="m18"?h.clone().add(new THREE.Vector3(0,j?-.022:.022,.085)):x.id==="m84"?end(handle,1):x.id==="m89"?h.clone().add(new THREE.Vector3(0,0,.085)):h;
            if(["m18","m89"].includes(x.id))for(const [k,loop] of loops.entries()){
              assert(end(loop,1).distanceTo(attachment)<1e-5);
              assert(end(loop,-1).distanceTo(end(handle,k?1:-1))<1e-5);
            }
            assert(end(line,1).distanceTo(attachment)<1e-5,name+" estremità");
            if(main.visible)assert(end(line,-1).distanceTo(end(main,1))<1e-5,name+" rinvio");
            if(main.visible)assert(Math.abs(line.scale.y-(x.id==="m11"?.18:name.includes("Face Pull")?.36:.315))<.001,name+" lunghezza corda");
          }
          assert(feedLine.visible===column.visible&&wrapped.visible===column.visible,name);
          if(main.visible&&j)continue;
          const {rack,rung,elastic,cord}=v.cables;
          assert.equal(rack.visible,x.id==="m86");
          if(x.id==="m86"){
            assert(!main.visible&&!column.visible&&line.visible&&line.material===elastic,name);
            const start=end(line,-1);
            assert(Math.abs(start.y-pos("Neck").y-.146)<.001,name+" altezza elastico");
            assert(Math.abs(start.z-rung.position.z+.02)<.001&&Math.abs(start.x-(j?-.026:.026))<.001,name+" ancoraggio");
            if(!i)assert(line.scale.y<.72,name+" partenza");
            if(i===90)assert(line.scale.y>1.07,name+" tirata");
            continue;
          }
          assert(line.material===cord,name+" ripristino cavo");
          assert(column.visible,name);
          const axis=new THREE.Vector3(0,1,0).applyQuaternion(wheel.quaternion);
          const vertex=k=>new THREE.Vector3().fromBufferAttribute(wrapped.geometry.attributes.position,k);
          for(const [segment,side,k] of [[feedLine,1,0],[main.visible?main:line,-1,24]]){
            const contact=end(segment,side),radius=contact.clone().sub(origin);
            const direction=end(segment,1).sub(end(segment,-1)).normalize();
            const arc=vertex(k).lerp(vertex(k+100),.5).applyQuaternion(wrapped.quaternion).add(wrapped.position);
            assert(arc.distanceTo(contact)<1e-5&&Math.abs(radius.length()-.072)<1e-5,name+" gola");
            assert(Math.abs(radius.dot(direction))<1e-5&&Math.abs(axis.dot(direction))<1e-5&&Math.abs(axis.dot(radius))<1e-5,name+" tangente");
          }
        }
        if(x.id==="m18"){
          const [a,b]=stations.map(s=>s.line);
          const origin=end(a,-1),delta=end(a,1).sub(origin),point=new THREE.Vector3();
          const ray=new THREE.Ray(origin,delta.normalize());
          const gap=Math.sqrt(ray.distanceSqToSegment(end(b,-1),end(b,1),point));
          if(i===90)assert(point.distanceTo(origin)<a.scale.y&&point.distanceTo(origin)>0,name+" incrocio");
          pin("Neck");pin("Hips");
          assert(palm.distanceTo(pos("RightHand"))>.14,name+" separazione prese");
          for(const [side,other] of [["Left","Right"],["Right","Left"]]){
            const hand=pos(side+"Hand"),upper=pos(side+"Arm");
            assert(Math.abs(hand.distanceTo(upper)-.531)<.002,name+" arco");
            if(!i)assert(Math.abs(hand.x-pos(other+"Arm").x)<.004&&hand.z>upper.z+.28,name+" partenza");
            if(i===90)assert(Math.abs(hand.z-upper.z)<.005&&Math.abs(hand.y-upper.y)<.045,name+" arrivo a T");
          }
          const radii=[a,b].reduce((r,l)=>r+l.scale.x*l.geometry.parameters.radiusTop,0);
          assert(gap-radii>.012,name+" distanza superfici "+(gap-radii));
        }
        if(x.id==="m90"){
          pin("RightForeArm");
          for(const [j,{line,handle,stopper}] of stations.entries()){
            const side=j?"Right":"Left",hand=pos(side+"Hand"),upper=pos(side+"Arm"),el=pos(side+"ForeArm");
            assert(Math.abs(pos(side+"Foot").x-upper.x)<.001,name+" piedi");
            if(!i)assert(Math.abs(el.y-hand.y)<.001&&Math.abs(hand.x)<Math.abs(upper.x),name+" presa stretta");
            if(i===90)assert(hand.clone().sub(el).angleTo(el.sub(upper))<.001,name+" distensione");
            const axis=end(line,1).sub(end(line,-1)).normalize();
            assert(stopper.visible&&Math.abs(stopper.position.clone().sub(hand).dot(axis)-.091)<.001);
            assert(axis.angleTo(end(handle,1).sub(end(handle,-1)))<.001,name+" corda");
            assert(axis.angleTo(new THREE.Vector3(1,0,0).applyQuaternion(v.grasp[j].hand.quaternion))<.001,name+" pugno");
          }
        }
        if(["m89","m90"].includes(x.id))pin("LeftForeArm");
        if(x.id==="m89")assert(Math.abs(palm.y-elbow.y)<.002,name);
        // The distances below test the selected study protocol on this rig.
        // Tolerances are software checks, not clinical ranges.
        const shoulder=pos("LeftArm"),right=pos("RightHand"),width=shoulder.distanceTo(pos("RightArm"));
        const arm=palm.clone().sub(shoulder);
        const straight=shoulder.distanceTo(elbow)+elbow.distanceTo(palm);
        const near=(a,b,tol=.002)=>assert(Math.abs(a-b)<tol,name+" "+a+" ≠ "+b);
        if(["m97","m22","m104","m11","m43"].includes(x.id)){
          pin("Neck");pin("Hips");
          near(pos("Neck").z-pos("Hips").z,-.04*1.78/6.58618);
        }
        if(["m97","m22","m104"].includes(x.id))near(palm.distanceTo(right)/width,x.id==="m104"?1.5:1);
        if(x.id==="m97"){
          near(arm.length(),straight);
          if(!i)near(palm.y,pos("Neck").y+.104);
          if(i===90)near(palm.y,pos("Spine1").y);
        }
        if(x.id==="m84"){
          near(arm.length(),straight);near(arm.z,0);
          if(!i){near(arm.x,0);near(palm.y,end(stations[0].line,-1).y,.015)}
          if(i===90)near(arm.y,0);
        }
        if(["m11","m43"].includes(x.id)){
          if(!i)near(arm.length(),straight);
          if(i===90)near(palm.y,pos(x.id==="m11"?"Spine1":"Spine2").y+.059,.008);
        }
        if(i===90){
          const d=palm.clone().sub(firstHand);
          const valid={
            m22:d.y<-.4&&palm.x<.24,m104:d.y<-.4&&palm.x>.26,
            m11:d.z<-.24&&elbow.x<.22,m43:d.z<-.24&&elbow.x>.36,
            m84:d.x>.35&&Math.abs(palm.y-pos("LeftArm").y)<.03,
            m18:d.x>.45&&d.y<-.15,m85:d.z<-.3&&d.x>.17,m86:d.z<-.3&&d.x>.17,
            m89:d.x>.27,m90:d.y<-.25,m97:d.y<-.49
          };
          assert(valid[x.id],name+" direzione");
        }
      }
    }
    for (const [j, { hand, wrist }] of v.grasp.entries()) {
      const r = v.propRefs,
        db = j ? r.dbR : r.dbL;
      const closed =
        db.visible || r.bell.visible || r.bb.visible || r.grips.visible || r.goblet.visible || (r.cableCol.visible&&(!["m84","m89"].includes(x.id)||!j));
      assert.equal(hand.visible, closed, name + " presa");
      if (!closed) continue;
      if (i)
        assert(
          orient["presa" + j].angleTo(hand.quaternion) < (25 * Math.PI) / 180,
          name + " scatto presa",
        );
      orient["presa" + j] = hand.quaternion.clone();
      const center = hand.position;
      const side = j ? "Right" : "Left";
      const elbow = pos(side + "ForeArm");
      assert(center.distanceTo(pos(side + "Hand")) < 0.022, name + " polso");
      const end = new THREE.Vector3(0, wrist.scale.y / 2 - 0.01, 0)
        .applyQuaternion(wrist.quaternion)
        .add(wrist.position);
      assert(
        end.distanceTo(pos(side + "Hand").lerp(elbow, 0.29)) < 0.001,
        name + " avambraccio",
      );
      const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(hand.quaternion);
      // Sample all four digits in local handle space. Each should reach
      // the shaft in at least three quadrants, with less than 1 mm clearance.
      if (!i && (db.visible || r.bell.visible || r.bb.visible || r.grips.visible)) {
        const mesh = hand.children[0],
          verts = mesh.geometry.attributes.position;
        const radius = r.bb.visible ? 0.016 : 0.018;
        for (let finger = 0; finger < 4; finger++) {
          const nearest = Array(4).fill(Infinity);
          for (let k = 0; k < verts.count; k++) {
            if (Math.abs(verts.getX(k) - (finger - 1.5) * 0.0205) > 0.003)
              continue;
            const y = verts.getY(k) * mesh.scale.y,
              z = verts.getZ(k) * mesh.scale.z;
            const quadrant = (y > 0 ? 1 : 0) + (z > 0 ? 2 : 0);
            nearest[quadrant] = Math.min(nearest[quadrant], Math.hypot(y, z));
          }
          assert(
            nearest.filter((r) => Math.abs(radius - r) < 0.001).length >= 3,
            name + " contatto dito " + finger,
          );
        }
      }
      if (db.visible) {
        assert(center.distanceTo(db.position) < 0.001, name + " manubrio");
        assert(
          axis.angleTo(
            new THREE.Vector3(1, 0, 0).applyQuaternion(db.quaternion),
          ) < 0.001,
          name + " asse",
        );
      }
      if (r.bb.visible) {
        assert(
          Math.hypot(center.z - r.bb.position.z, center.y - r.bb.position.y) <
            0.001 &&
            Math.abs(center.x) < 0.65 &&
            Math.abs(axis.x) > 0.999,
          name + " bilanciere",
        );
      }
      if(x.id==="m96")assert(r.bb.visible&&!db.visible&&Math.abs(center.z-.139)<.001,name+" asta");
      if(x.id==="m94"){
        assert(r.bell.visible&&!db.visible&&!r.goblet.visible&&Math.abs(axis.y)>.999);
        const rail=r.bell.children[2].geometry.parameters.path;
        const horn=rail.getPoint(j?.2:.8).add(r.bell.position);
        assert(center.distanceTo(horn)<.001&&Math.abs(horn.z-.140)<.001,name+" presa");
      }else assert(!r.bell.visible);
      if (r.goblet.visible)
        assert(
          Math.abs(Math.abs(center.x) - 0.066) < 0.001 &&
            Math.abs(center.y - r.goblet.position.y - 0.11) < 0.001,
          name + " disco",
        );
    }
    for (const [key, bone] of Object.entries(v.bones)) {
      const point = bone.getWorldPosition(new THREE.Vector3()),
        q = bone.getWorldQuaternion(new THREE.Quaternion());
      if (i) {
        assert(
          point.distanceTo(prev[key]) < 0.055,
          name + " jump " + key + " " + i,
        );
        assert(
          q.angleTo(orient[key]) < (25 * Math.PI) / 180,
          name + " rotation " + key + " " + i,
        );
      }
      prev[key] = point;
      orient[key] = q;
    }
    for (const s of ["Left", "Right"]) {
      if (
        ["rdl", "squat", "hip_thrust"].includes(anim) ||
        /Bulgari|Nordic|Push-Up|45°/.test(name)
      ) {
        if (s === "Left" || !/monopodalico/i.test(name)) pin(s + "Foot");
      }
      if (/Trazioni|Push-Up/.test(name)) pin(s + "Hand");
      if (s === "Left" && name.includes("Push-Up")) {
        if (i === 0) fixed.set("initialHeight", pos("Neck").y);
        if (i === 100)
          assert(
            pos("Neck").y < fixed.get("initialHeight") - 0.15,
            "Push-up descent",
          );
      }
      if (/Push-Up/.test(name))
        assert(
          pos(s + "Hand").distanceTo(
            new THREE.Vector3(s === "Left" ? 0.27 : -0.27, 0.128, 0.455),
          ) < 0.002,
          name + " grip",
        );
      if (/Nordic/.test(name)) pin(s + "Leg");
      if (/Hammer Curl|Pushdown/.test(name)) pin(s + "ForeArm");
      if (/Front Squat Bilanciere|Stacco Rumeno Bilanciere/.test(name))
        pin(s + "Load", pos(s + "Hand").setY(0));
    }
    if(x.id==="m93"){
      const phase=i%200;
      assert(!v.propRefs.dbL.visible&&!v.propRefs.dbR.visible,name);
      if(phase>=40&&phase<=160)pin("LeftFoot");
      if(phase<=40||phase>=160)pin("RightFoot");
      if(phase===0)assert(Math.abs(pos("LeftFoot").z-pos("RightFoot").z)<.001);
    }else if (/Step-Up|Affondi Indietro/.test(name)) pin("LeftFoot");
    if (anim === "hip_thrust")
      pin("support", pos("LeftArm").lerp(pos("RightArm"), 0.5));
  }
  if(anim==="roll")assert(Math.abs(maxFlexion-(x.id==="m83"?90:150))<1,name+" angolo finale "+maxFlexion);
  assert(drawn,name+" freccia assente");
  v.animPlaying=false;
  assert(traceBounds.getSize(new THREE.Vector3()).length()>.02,name+" traiettoria immobile");
}
for (const x of variants) check(x);
// Compare outbound and inbound poses at matching progress through each phase.
v.curVariant=variants.find(x=>x.id==="m83");
v.updatePropsVisibility();
const rollPose=phase=>{
  v.animTime=phase*7.2;v.animateRig(0);
  return ["LeftFoot","RightLeg","Hips","Neck","RightArm","LeftHand","RightHand"].map(pos);
};
let previousZ=0;
for(let i=0;i<=64;i++){
  const out=rollPose(.92*.56*i/64),back=rollPose(1-.92*.44*i/64);
  assert(out.every((a,j)=>a.distanceTo(back[j])<1e-5),"corsa corta "+i);
  assert(out[5].z>previousZ,"avanzamento "+i);
  previousZ=out[5].z;
}
for(const id of ["m84","m19","m89"]){
  const original=v.activeRight;
  v.curVariant=variants.find(x=>x.id===id);
  for(const right of [true,false,true]){
    v.activeRight=()=>right;
    v.updatePropsVisibility();
    const side=right?"Right":"Left",idle=right?"Left":"Right";
    let rest;
    for(let i=0;i<=200;i++){
      v.animTime=7.2*i/200;v.animateRig(0);
      assert.equal(v.traceJoint(),v.bones["mixamorig"+side+"Hand"]);
      const hand=pos(side+"Hand"),fixed=pos(idle+"Hand");
      rest??=fixed;
      assert(rest.distanceTo(fixed)<.001);
      if(id==="m89"){
        const elbow=pos(side+"ForeArm"),fore=hand.clone().sub(elbow),upper=pos(side+"Arm").sub(elbow);
        assert(Math.abs(fore.angleTo(upper)-Math.PI/2)<.001&&Math.abs(fore.y)<.001);
        const angle=Math.atan2(fore.x*(right?-1:1),fore.z)*180/Math.PI;
        if(!i||i===90)assert(Math.abs(angle-(i?47.8:-42))<.01);
        const line=v.cables.stations[right?1:0].line;
        assert(Math.abs(line.position.y-elbow.y)<.001);
      }else if(i===(id==="m19"?108:90))assert(Math.abs(hand.y-pos(side+"Arm").y)<.002);
      if(id==="m19"){
        assert.equal(v.propRefs.dbR.visible,right);
        assert.equal(v.propRefs.dbL.visible,!right);
      }else for(const station of v.cables.stations){
        const active=right===(station.sign<0);
        for(const mesh of ["line","column","wrapped","handle","feedLine"])assert.equal(station[mesh].visible,active);
        if(active)assert(station.handle.position.distanceTo(hand)<.001);
      }
    }
  }
  v.activeRight=original;
}
assert.equal(checked.size,12);
console.log("OK · 54 riferimenti, 12 varianti con cavo, elastico o trazioni assistite");
function verifyProjection(){
  const target=new THREE.Vector3();
  v.controls={target,update(){v.camera.lookAt(target);v.camera.updateMatrixWorld()}};
  let views=0;
  const original=v.activeRight;
  for(const x of variants)for(const right of (["m19","m84","m89"].includes(x.id)?[true,false]:[false])){
    v.activeRight=()=>right;
    v.curVariant=x;v.updatePropsVisibility();v.frameExercise(x);
    v.animPlaying=true;
    v.pathKey=null;v.animTime=0;v.animateRig(0);
    for(const [w,h] of [[320,185],[390,345],[320,510]]){
      Object.assign(v.renderer.domElement,{clientWidth:w,clientHeight:h});
      v.frameViewport(w,h);
      v.drawTrace();
      const decode=key=>svg[key+".d"].slice(1).split(" L").map(pair=>new THREE.Vector2(...pair.split(",").map(Number)));
      const arc=decode("fullArc");
      assert.equal(arc.length,65);
      for(const q of arc)assert(q.x>10&&q.y>10&&w-q.x>10&&h-q.y>10,x.name+" fuori "+w+"×"+h);
      const span=list=>Math.max(...new THREE.Box2().setFromPoints(list).getSize(new THREE.Vector2()).toArray());
      if(svg["detailArc.display"]==="inline"){
        const detail=decode("detailPath");
        const zoom=Number(svg["detailScale.text"].slice(1));
        assert(zoom>=2&&zoom<=16);
        assert.equal(detail.length,arc.length);
        for(let i=0;i<arc.length;i++){
          const delta=arc[i].clone().sub(arc[0]).multiplyScalar(zoom);
          assert(delta.distanceTo(detail[i].clone().sub(detail[0]))<.3,x.name+" ingrandimento");
        }
        assert(span(detail)>30&&span(detail)<63,x.name+" dettaglio");
      }else assert(span(arc)>=30.98,x.name+" traccia troppo corta");
      views++;
    }
  }
  v.activeRight=original;
  assert.equal(views,222);
  console.log("OK · 67 voci e lato opposto per le 6 alzate e le extrarotazioni × 3 formati, limiti della traccia e proporzioni del dettaglio");
  v.controls=null;v.animPlaying=false;
}
verifyProjection();
Object.assign(p, {
  active: true,
  phase: "WORK",
  time: 1,
  period: 4,
  inManualPause: true,
});
const speed=plan.flatMap(d=>d.exercises).find(e=>e.variants.some(x=>x.id==="m94"));
assert.equal(speed.period,4);
v.curVariant=speed.variants.find(x=>x.id==="m94");
v.updatePropsVisibility();
const standingHeight=()=>{
  v.animateRig(0);
  return pos("Hips").y;
};
for(const start of [0,4]){
  p.time=start;
  const top=standingHeight();
  for(const [seconds,phase,drop] of [[.75,"SCENDI",.1905],[1.5,"SPINGI",.381],[1.95,"SPINGI",.1905],[2.41,"FERMO",0],[3.95,"FERMO",0]]){
    p.time=start+seconds;
    assert(Math.abs(top-standingHeight()-drop)<.002,"goblet "+p.time);
    assert.equal(v.lastPhaseLabel,phase);
  }
}
p.time=1;
v.curVariant = variants.find((x) => x.name.includes("Suitcase"));
for (const side of [0, 1]) {
  p.side = side;
  v.updatePropsVisibility();
  v.animateRig(0);
  assert.equal(v.grasp[side ? 0 : 1].hand.visible, true);
  assert.equal(v.grasp[side ? 1 : 0].hand.visible, false);
}
p.active = false;
console.log("OK · 67 varianti con 401–1001 pose, continuità e vincoli di appoggio");
if (process.env.MUSCLES_GLB)
  (async () => {
    const { GLTFLoader } = await import(
      require("node:url").pathToFileURL(
        require("node:path").resolve(
          require.resolve("three"),
          "../../examples/jsm/loaders/GLTFLoader.js",
        ),
      ).href
    );
    const buf = require("fs").readFileSync(process.env.MUSCLES_GLB);
    const { scene } = await new GLTFLoader().parseAsync(
      buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
      "",
    );
    const box = new THREE.Box3().setFromObject(scene);
    const scale = 1.78 / (box.max.y - box.min.y);
    scene.position.y = -box.min.y * scale;
    v.buildRig(scene, scene.children, scale);
    const body = v.rig.children.find((o) => o.isSkinnedMesh),
      vert = new THREE.Vector3();
    // Test the swept radius of each visible free cable or bar against the
    // rendered anatomical triangles. The segment ends have rounded caps.
    for(const id of ["m69","m106","m88"]){
      v.curVariant=variants.find(x=>x.id===id);
      v.updatePropsVisibility();v.animTime=0;v.animateRig(0);
      const seat=v.propRefs.seat;
      assert.equal(seat.visible,id==="m88");
      seat.updateMatrixWorld(true);
      const pad=new THREE.Box3().setFromObject(seat.children[0]);
      const drawn=[...new Set(body.geometry.index.array.subarray(0,body.geometry.drawRange.count))];
      const soles=drawn.filter(j=>body.getVertexPosition(j,vert).applyMatrix4(body.matrixWorld).y<.12);
      const hips=scene.children.filter(m=>m.name==="gluteus-maximus");
      const plantar=scene.children.find(m=>m.name==="flexor-digitorum-brevis");
      let heelStart;
      for(let i=0;i<=24;i++){

        v.animTime=7.2*i/24;v.animateRig(0);
        const low=[Infinity,Infinity];
        for(const j of soles){
          body.getVertexPosition(j,vert).applyMatrix4(body.matrixWorld);
          const side=Number(vert.x>0);
          low[side]=Math.min(low[side],vert.y);
        }
        assert(low.every(y=>Math.abs(y)<.003),id+" suolo "+low);
        const heel=v.traceJoint().getWorldPosition(new THREE.Vector3());
        let posterior=Infinity;
        for(let j=0;j<plantar.geometry.attributes.position.count;j++){
          body.getVertexPosition(plantar.userData.first+j,vert).applyMatrix4(body.matrixWorld);
          if(vert.x>0&&vert.z<posterior)posterior=vert.z;
        }
        assert(Math.abs(heel.z-posterior)<.002,id+" tallone");
        body.getVertexPosition(plantar.userData.first+264,vert).applyMatrix4(body.matrixWorld);
        assert(heel.distanceTo(vert)<.002,id+" traccia sul piede");
        heelStart??=heel;
        if(i===11)assert(heel.y-heelStart.y>.06,id+" escursione tallone");
        if(i===24)assert(heel.distanceTo(heelStart)<.001,id+" ritorno tallone");
        if(id==="m88"){
          // Compare palm and quadriceps surface samples in 1 cm cells.
          const top=new Map(),gaps=[Infinity,Infinity],toes=[Infinity,Infinity];
          for(const group of [/^vastus-|^rectus-femoris$/, /-hand$|^palmar-interossei$|^(abductor|flexor)-pollicis-brevis$/]){
            for(const m of scene.children.filter(m=>group.test(m.name))){
              const palm=!/^(vastus-|rectus-femoris)/.test(m.name);
              for(let j=0;j<m.geometry.attributes.position.count;j++){
                body.getVertexPosition(m.userData.first+j,vert).applyMatrix4(body.matrixWorld);
                const key=Math.round(vert.x*100)*1000+Math.round(vert.z*100);
                if(!palm)top.set(key,Math.max(vert.y,top.get(key)??-Infinity));
                else if(top.has(key)){
                  const k=Number(vert.x>0);
                  gaps[k]=Math.min(gaps[k],vert.y-top.get(key));
                }
              }
            }
          }
          for(const j of soles){
            body.getVertexPosition(j,vert).applyMatrix4(body.matrixWorld);
            if(vert.z>pos(vert.x>0?"LeftFoot":"RightFoot").z+.075){
              const k=Number(vert.x>0);
              toes[k]=Math.min(toes[k],vert.y);
            }
          }
          assert(gaps.every(g=>Math.abs(g)<.006),id+" mani "+gaps);
          assert(toes.every(g=>Math.abs(g)<.004),id+" avampiedi "+toes);
          let gap=Infinity;
          for(const m of hips)for(let j=0;j<m.geometry.attributes.position.count;j++){
            body.getVertexPosition(m.userData.first+j,vert).applyMatrix4(body.matrixWorld);
            if(Math.abs(vert.x)<pad.max.x&&vert.z>pad.min.z&&vert.z<pad.max.z)
              gap=Math.min(gap,vert.y-pad.max.y);
          }
          assert(Math.abs(gap)<.005,id+" seduta "+gap);
        }
      }
    }
    console.log("OK · 75 pose dei polpacci, appoggio dei piedi e della seduta");
    // Probe the visible foot surfaces on both sides, including the first
    // and last contacts. Restrict the vertex set to the lower legs at rest.
    for(const id of ["m93","m103","m96"]){
      const step=id!=="m96";
      v.curVariant=variants.find(x=>x.id===id);
      const period=step?5:4;
      for(const side of [0,1]){
        const lead=side?"Left":"Right",other=side?"Right":"Left";
        Object.assign(p,{active:true,time:0,period,phase:"WORK",side,inManualPause:true});
        v.updatePropsVisibility();v.animateRig(0);
        const deck=new THREE.Box3().setFromObject(v.propRefs.step.children[0]);
        assert.equal(v.propRefs.step.visible,step);
        if(step)assert(Math.abs(deck.max.y-.2)<1e-6&&!v.propRefs.bench.visible);
        const vertices=[...new Set(body.geometry.index.array.subarray(0,body.geometry.drawRange.count))]
          .filter(j=>body.getVertexPosition(j,vert).applyMatrix4(body.matrixWorld).y<.39);
        const start=pos(lead+"Foot"),hip=pos("Hips");
        for(let i=0;i<40;i++){
          p.time=i*period/40;
          v.animateRig(0);v.drawTrace();
          assert.equal(v.guideSide(),lead);
          if(id!=="m93")assert(pos(lead+"Foot").distanceTo(start)<.001,id+" appoggio");
          const a=new THREE.Box3(),b=new THREE.Box3();
          for(const j of vertices){
            body.getVertexPosition(j,vert).applyMatrix4(body.matrixWorld);
            const front=(vert.x>0)===!!side;
            if(vert.y>(step?(front?.314:.49):.10))continue;
            (front?a:b).expandByPoint(vert);
            if(step&&vert.z>=deck.min.z&&vert.z<=deck.max.z)
              assert(vert.y>=deck.max.y-.002,id+" intersezione gradino");
          }
          const close=(x,y)=>assert(Math.abs(x-y)<.003,id+" "+i+" "+x+" / "+y);
          if(id==="m93"){
            if(i>=8&&i<=32){
              close(a.min.y,.20);
              assert(a.min.z>deck.min.z&&a.max.z<deck.max.z);
            }else close(b.min.y,0);
            if(!i){close(a.min.y,0);close(b.min.y,0)}
            if(i>=18&&i<=20){
              close(b.min.y,.20);
              assert(b.min.z>deck.min.z&&b.max.z<deck.max.z);
              assert(pos("Hips").y>hip.y+.20);
            }
            if(i===8||i===32)close(b.min.y,0);
            continue;
          }
          close(a.min.y,step?.20:0);
          if(step){
            assert(a.min.z>deck.min.z&&a.max.z<deck.max.z);
            if(!i)close(b.min.y,0);

          }else{
            close(b.min.y,0);
            close(b.max.z,a.min.z);
            assert(pos(other+"Foot").y>pos(lead+"Foot").y+.075);
            if(i===20)assert(pos("Hips").z<hip.z-.20);
          }
        }
      }
    }
    p.active=false;
    console.log("OK · 240 pose dei piedi, appoggi e lato guida di step-up e B-Stance");
    const checkedLines=new Set();
    for(const x of [...variants].sort((a,b)=>Number(["m90","m18","m96","m94"].includes(b.id))-Number(["m90","m18","m96","m94"].includes(a.id)))){
      if(!["cable","bandface","kettlebell","barbell"].includes(x.prop)||checkedLines.has(x.id))continue;
      checkedLines.add(x.id);
      const original=v.activeRight;
      for(const right of (["m84","m89","m96"].includes(x.id)?[false,true]:[false])){
      v.activeRight=()=>right;
      v.curVariant=x;v.updatePropsVisibility();
      const {stations,main,bar}=v.cables;
      const head=v.bones.mixamorigNeck.children.find(c=>c.isMesh);
      const shell=head.geometry.attributes.position,offset=body.geometry.attributes.position.count;
      const headIdx=Array.from(head.geometry.index.array,k=>k+offset);
      const idx=body.geometry.index.array;
      const points=[],ray=new THREE.Ray(),hit=new THREE.Vector3(),axis=new THREE.Vector3();
      const tip=new THREE.Vector3(),bounds=new THREE.Box3(),face=new THREE.Triangle();
      const edgeNear=(a,b,r2,length)=>ray.distanceSqToSegment(a,b,hit)<r2&&
        hit.distanceToSquared(ray.origin)<=length*length;
      const errors=new Set();
      const seen=new Uint32Array(body.geometry.attributes.position.count);
      for(let i=0;i<=32;i++){
        v.animTime=7.2*i/32;v.animateRig(0);
        const count=Math.min(body.geometry.drawRange.count,idx.length);
        head.updateWorldMatrix(true,false);
        for(let j=0;j<shell.count;j++)(points[offset+j]??=new THREE.Vector3()).fromBufferAttribute(shell,j).applyMatrix4(head.matrixWorld);
        for(let j=0;j<count;j++){
          const k=idx[j];if(seen[k]===i+1)continue;
          seen[k]=i+1;
          body.getVertexPosition(k,points[k]??=new THREE.Vector3()).applyMatrix4(body.matrixWorld);
        }
        const lines=[main,bar,...stations.map(s=>s.line),...stations.map(s=>s.feedLine),...stations.flatMap(s=>s.loops),...stations.map(s=>s.stopper)];
        if(x.id==="m94"){
          const bell=v.propRefs.bell;
          const radius=bell.children[0].geometry.parameters.radius;
          for(let j=0;j<count;j+=3){
            face.set(points[idx[j]],points[idx[j+1]],points[idx[j+2]]);
            if(face.closestPointToPoint(bell.position,hit).distanceTo(bell.position)<radius){
              const m=scene.children.find(m=>idx[j]>=m.userData.first&&idx[j]<m.userData.first+m.geometry.attributes.position.count);
              errors.add(m.name+" "+i);
            }
          }
          continue;
        }
        if(x.id==="m23"||x.prop==="barbell"){
          const grip=Math.abs(pos("LeftHand").x);
          const shaft=v.propRefs.bb.children[0],half=shaft.scale.y*shaft.geometry.parameters.height/2;
          const part=(x1,x2)=>({
            visible:true,geometry:shaft.geometry,quaternion:shaft.quaternion,
            scale:{x:1,y:(x2-x1)/shaft.geometry.parameters.height},
            position:v.propRefs.bb.position.clone().add(new THREE.Vector3((x1+x2)/2,0,0))
          });
          lines.splice(0,lines.length,null,part(-grip,grip),part(grip,half),part(-half,-grip));
        }
        for(const [n,line] of lines.entries()){
          if(!line?.visible)continue;
          // The moulded grip wraps the final 55 mm. Check the axis even
          // there, and the full radius along the unobstructed section.
          const radius=line.geometry.parameters.radiusTop*line.scale.x;
          if((x.id==="m23"||x.prop==="barbell")&&n===3)line.quaternion=line.quaternion.clone().invert();
          const trim=n>=4||n===0||["m84","m89","m18"].includes(x.id)?0:.055,length=line.scale.y*line.geometry.parameters.height-trim*(n===1?2:1);
          assert(radius>0&&length>0,x.name);
          const total=line.scale.y*line.geometry.parameters.height;
          const center=line.position;
          axis.set(0,1,0).applyQuaternion(line.quaternion);
          ray.direction.copy(axis);ray.origin.copy(center).addScaledVector(axis,-total/2+(n===1?trim:0));
          tip.copy(center).addScaledVector(axis,total/2-trim);
          bounds.makeEmpty().expandByPoint(ray.origin).expandByPoint(tip).expandByScalar(radius);
          const full=new THREE.Ray(ray.origin.clone().addScaledVector(axis,n===1?-trim:0),axis);
          bounds.expandByPoint(full.origin).expandByPoint(tip.clone().addScaledVector(axis,trim));
          const r2=radius*radius;
          for(const [idx,limit] of [[body.geometry.index.array,count],[headIdx,headIdx.length]])for(let j=0;j<limit;j+=3){
            const a=points[idx[j]],b=points[idx[j+1]],c=points[idx[j+2]];
            if(Math.min(a.x,b.x,c.x)>bounds.max.x||Math.max(a.x,b.x,c.x)<bounds.min.x||
               Math.min(a.y,b.y,c.y)>bounds.max.y||Math.max(a.y,b.y,c.y)<bounds.min.y||
               Math.min(a.z,b.z,c.z)>bounds.max.z||Math.max(a.z,b.z,c.z)<bounds.min.z)continue;
            face.set(a,b,c);
            if(!(full.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(full.origin)<=total||
              edgeNear(a,b,r2,length)||edgeNear(b,c,r2,length)||edgeNear(c,a,r2,length)||
              face.closestPointToPoint(ray.origin,hit).distanceToSquared(ray.origin)<r2||
              face.closestPointToPoint(tip,hit).distanceToSquared(tip)<r2))continue;
            const m=scene.children.find(m=>idx[j]>=m.userData.first&&idx[j]<m.userData.first+m.geometry.attributes.position.count);
            errors.add(n+" "+(m?.name||"testa")+" "+i);
          }
        }
      }
      assert.deepEqual([...errors].slice(0,5),[],x.name+" intersezioni "+[...errors].slice(0,5));
      }
      v.activeRight=original;
    }
    assert.equal(checkedLines.size,15);
    console.log("OK · 15 varianti e lato opposto di alzate, extrarotazioni e B-Stance × 33 pose, cavi e barre rispetto al corpo e alla testa");
    for (const x of variants) {
      v.curVariant = x;
      v.updatePropsVisibility();
      const support = [v.propRefs.bench, v.propRefs.incBench].find(
        (b) => b.visible,
      );
      if (support) {
        const supportedRow=["m10","m105"].includes(x.id);
        const checkContact=supportedRow||x.id==="m99";
        for(const pad of supportedRow?[support.children[0],support.children[2]]:[support.children[0]]){
        pad.geometry.computeBoundingBox();
        const b = pad.geometry.boundingBox.max;
        const localPoint = new THREE.Vector3();
        for (let i = 0; i <= 16; i++) {
          v.animTime = (7.2 * i) / 16;
          v.animateRig(0);
          support.updateMatrixWorld(true);
          const inv = pad.matrixWorld.clone().invert();
          let gap=Infinity;
          for (const m of scene.children.slice(24)) {
            for (let j = 0; j < m.geometry.attributes.position.count; j += checkContact?1:7) {
              body
                .getVertexPosition(m.userData.first + j, localPoint)
                .applyMatrix4(body.matrixWorld)
                .applyMatrix4(inv);
              if(checkContact&&Math.abs(localPoint.x)<b.x&&Math.abs(localPoint.z)<b.z&&
                 (pad===support.children[2]?/tibialis|longus/.test(m.name):/pectoralis-major/.test(m.name)))
                gap=Math.min(gap,Math.abs(localPoint.y-b.y));
              const depth = Math.min(
                b.x - Math.abs(localPoint.x),
                b.y - Math.abs(localPoint.y),
                b.z - Math.abs(localPoint.z),
              );
              if (depth > 0.005)
                throw Error(x.name + " panca " + m.name + " " + depth);
            }
          }
          if(checkContact)assert(gap<.005,x.name+" distanza appoggio "+gap);
        }
        }
      }
      const drawn = new Set(body.geometry.index.array.subarray(0,body.geometry.drawRange.count));
      let low = 1,
        key;
      for (let i of [0, 1.8, 3.55, 5.1, 10.2]) {
        v.animTime = i;
        v.animateRig(0);
        for (let m of scene.children) {
          let first = m.userData.first;
          for (let j = 0; j < m.geometry.attributes.position.count; j += 21) {
            if(!drawn.has(first+j))continue;
            body
              .getVertexPosition(first + j, vert)
              .applyMatrix4(body.matrixWorld);
            if (vert.y < low) {
              low = vert.y;
              key = m.name;
            }
          }
        }
      }
      assert(low >= -0.005, x.name + " " + key + " " + low);
    }
    console.log(
      "OK · campioni della superficie rispetto al pavimento e alle panche",
    );
  })();
