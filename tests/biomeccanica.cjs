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
const [v, plan] = vm.runInNewContext(
  slice("const PLAN =", "let VizEngine=") +
    slice("const _vA =", "engine.init();") +
    ";[engine,PLAN]",
  { THREE, p, document: { getElementById: () => null }, performance },
);
v.scene = new THREE.Scene();
v.propsGroup = new THREE.Group();
v.buildGymProps();
v.buildRig({ position: new THREE.Vector3(0, 0.89, 0) }, [], 1.78 / 6.58618);
v.animPlaying = false;
const pos = (k) =>
  v.bones["mixamorig" + k].getWorldPosition(new THREE.Vector3());
const assert = require("node:assert/strict");
const variants = plan.flatMap((d) => d.exercises.flatMap((e) => e.variants));
assert.equal(variants.length, 67);
function check(x) {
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
    for (const [j, { hand, wrist }] of v.grasp.entries()) {
      const r = v.propRefs,
        db = j ? r.dbR : r.dbL;
      const closed =
        db.visible || r.bb.visible || r.grips.visible || r.goblet.visible || r.cableCol.visible;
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
      if (!i && (db.visible || r.bb.visible || r.grips.visible)) {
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
    if (/Step-Up|Affondi Indietro/.test(name)) pin("LeftFoot");
    if (anim === "hip_thrust")
      pin("support", pos("LeftArm").lerp(pos("RightArm"), 0.5));
  }
}
for (const x of variants) check(x);
Object.assign(p, {
  active: true,
  phase: "WORK",
  time: 1,
  period: 4,
  inManualPause: true,
});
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
    for (const x of variants) {
      v.curVariant = x;
      v.updatePropsVisibility();
      const support = [v.propRefs.bench, v.propRefs.incBench].find(
        (b) => b.visible,
      );
      if (support) {
        const pad = support.children[0];
        pad.geometry.computeBoundingBox();
        const b = pad.geometry.boundingBox.max;
        const localPoint = new THREE.Vector3();
        for (let i = 0; i <= 16; i++) {
          v.animTime = (7.2 * i) / 16;
          v.animateRig(0);
          support.updateMatrixWorld(true);
          const inv = pad.matrixWorld.clone().invert();
          for (const m of scene.children.slice(24)) {
            for (let j = 0; j < m.geometry.attributes.position.count; j += 7) {
              body
                .getVertexPosition(m.userData.first + j, localPoint)
                .applyMatrix4(body.matrixWorld)
                .applyMatrix4(inv);
              const depth = Math.min(
                b.x - Math.abs(localPoint.x),
                b.y - Math.abs(localPoint.y),
                b.z - Math.abs(localPoint.z),
              );
              if (depth > 0.005)
                throw Error(x.name + " panca " + m.name + " " + depth);
            }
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
