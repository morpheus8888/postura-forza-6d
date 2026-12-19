// Run with Node and playwright-core. No network, microphone or user profile.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(
  path.join(__dirname, "../index.html"),
  "utf8",
);
const fixture = source.replace(
  "window.appActions = {",
  "window.test = {p, secondsToFinish, get state(){return state}, tickPlayer, parseAnswer, get viz(){return VizEngine}};window.appActions = {",
);

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
  });
  try {
    const errors = [];
    for (const dictation of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (route) => {
        const url = route.request().url();
        if (url === "http://localhost/")
          return route.fulfill({ contentType: "text/html", body: fixture });
        if (process.env.MUSCLES_GLB) {
          const headers = { "Access-Control-Allow-Origin": "*" };
          if (url.endsWith("muscles.glb"))
            return route.fulfill({ path: process.env.MUSCLES_GLB, headers });
          const prefix = "https://unpkg.com/three@0.169.0/";
          if (url.startsWith(prefix))
            return route.fulfill({
              path: path.join(
                path.dirname(require.resolve("three")),
                "..",
                url.slice(prefix.length),
              ),
              headers,
            });
        }
        return route.abort();
      });
      await page.addInitScript((active) => {
        window.SpeechRecognition = active
          ? class {
              start() {
                window.listener = this;
              }
              abort() {}
            }
          : undefined;
        window.webkitSpeechRecognition = undefined;
        Object.defineProperty(window, "speechSynthesis", {
          value: {
            cancel() {},
            speak(u) {
              window.promptText = u.text;
              queueMicrotask(() => u.onend?.());
            },
          },
        });
      }, dictation);
      await page.goto("http://localhost/");
      if (process.env.MUSCLES_GLB) {
        await page.waitForFunction(() => window.test?.viz.rig, null, {
          timeout: 15000,
        });
        assert.equal(
          await page.evaluate(() => {
            let count = 0;
            const v = test.viz;
            if (v.atlasMeshes.length !== 177) throw Error("Atlante incompleto");
            v.animPlaying = true;
            for (let d = 1; d <= 6; d++) {
              appActions.selectDay(d);
              for (let i = 0; i < 6; i++) {
                appActions.previewEx(i);
                const ex = v.curEx;
                for (const variant of ex.variants) {
                  v.setExerciseContext(ex, variant);
                  for (const time of [0, 1.8, 3.55, 5.1, 7.3, 10.2]) {
                    v.animTime = time;
                    v.animateRig(0);
                    for (const bone of Object.values(v.bones)) {
                      if (!bone.matrixWorld.elements.every(Number.isFinite))
                        throw Error(variant.name);
                    }
                  }
                  if (v.pathPoints.length < 2)
                    throw Error("Traccia ferma: " + variant.name);
                  count++;
                }
              }
            }
            return count;
          }),
          67,
        );
      }
      await page.evaluate((active) => {
        test.state.dictate = active;
        appActions.selectDay(1);
        appActions.selectWeek(1);
        appActions.tempo("ul1_squat", 1);
      }, dictation);
      await page.click("#launch");
      assert.equal(await page.evaluate(() => test.p.duration), 480);
      await page.evaluate(() => {
        appActions.skip();
        appActions.skip();
        appActions.pause60();
      });
      assert.equal(await page.evaluate(() => test.p.duration), 24);
      if (!dictation && !process.env.MUSCLES_GLB) {
        for (const [width, height] of [
          [320, 568],
          [390, 844],
          [844, 390],
          [1280, 800],
        ]) {
          await page.setViewportSize({ width, height });
          const visible = await page.evaluate(() => {
            const inside = (id) => {
              const rect = document.getElementById(id).getBoundingClientRect();
              return (
                rect.width > 0 &&
                rect.top >= 0 &&
                rect.bottom <= innerHeight + 1 &&
                rect.left >= 0 &&
                rect.right <= innerWidth + 1
              );
            };
            return ["digits", "sound", "screen", "guided", "pause", "next", "stop", "move"].filter(
              (id) => !inside(id),
            );
          });
          assert.deepEqual(
            visible,
            [],
            width + "×" + height + " overflow " + visible,
          );
        }
        await page.setViewportSize({ width: 390, height: 844 });
      }
      await page.evaluate(() => {
        appActions.pause60();
        const { p, tickPlayer } = test;
        for (let i = 0; i < 20 && p.phase !== "REST_EX"; i++) {
          p.time = p.duration;
          tickPlayer();
          if (p.phase === "DONE") throw Error("Cambio mancante");
        }
      });
      assert.equal(await page.isVisible("#result"), true);
      if (dictation) {
        const reply = (text) =>
          page.evaluate(
            (t) => listener.onresult({ results: [[{ transcript: t }]] }),
            text,
          );
        await reply("venti chili, tre virgola cinque serie");
        assert.match(await page.evaluate(() => promptText), /Specifica/);
        await reply("dodici chili e mezzo, tre serie");
        assert.match(
          await page.evaluate(() => promptText),
          /12,5 chili, 3 serie/,
        );
        await reply("no erano quattro serie");
        assert.match(
          await page.evaluate(() => promptText),
          /12,5 chili, 4 serie/,
        );
        await reply("sì");
      } else {
        await page.fill("#weight", "12,5");
        await page.fill("#sets", "4");
        await page.click("#confirm");
      }
      assert.equal(await page.isVisible("#result"), false);
      const days = await page.evaluate(() => {
        const days = [];
        for (let day = 1; day <= 7; day++) {
          if (day !== 1) {
            appActions.selectDay(day);
            appActions.play();
            if (day === 7) {
              if (test.p.active) throw Error("Riposo");
              days.push(["REST", 0]);
              continue;
            }
          }
          for (let i = 0; i < 200 && test.p.phase !== "DONE"; i++) {
            test.p.time = test.p.duration;
            test.tickPlayer();
          }
          days.push([test.p.phase, test.p.results.length]);
          appActions.exitDone();
          appActions.setTab("oggi");
        }
        return days;
      });
      assert.deepEqual(
        days,
        Array.from({ length: 7 }, (_, i) => [
          i === 6 ? "REST" : "DONE",
          i === 6 ? 0 : 6,
        ]),
      );
      await page.evaluate(() => {
        appActions.setTab("progressi");
        appActions.edit(5, 1);
      });
      await page.fill("#sets", "2");
      await page.click("#confirm");
      await page.reload();
      assert.deepEqual(
        await page.evaluate(() => [
          test.state.tempo.ul1_squat,
          test.state.history.length,
          test.state.history.at(-1).sets,
          test.state.history.at(-1).results[0].w,
        ]),
        [6, 6, 6, 12.5],
      );
      if (!dictation && !process.env.MUSCLES_GLB) {
        await page.evaluate(() => appActions.setTab("impostazioni"));
        await page.click('button:has-text("Parte alta")');
        await page.reload();
        assert.equal(await page.evaluate(() => test.state.upperFirst), true);
        await page.evaluate(() => appActions.setTab("impostazioni"));
        await page.click('button:has-text("Parte bassa")');
        assert.equal(await page.evaluate(() => test.state.upperFirst), false);
        // Verify both rotations in a disposable browser profile.
        const days = await page.evaluate(() => {
          let count = 0;
          for (const upper of [false, true]) {
            appActions.setTab("impostazioni");
            appActions.setOrder(upper);
            for (let week = 1; week <= 4; week++)
              for (let calendar = 1; calendar <= 7; calendar++) {
                const day = upper
                  ? [2, 1, 4, 3, 6, 5, 7][calendar - 1]
                  : calendar;
                appActions.setTab("oggi");
                appActions.selectDay(calendar);
                appActions.selectWeek(week);
                appActions.play();
                const { p, tickPlayer } = test;
                if (day === 7) {
                  if (
                    p.active ||
                    document.querySelector("#launch").getClientRects().length
                  )
                    throw Error("Riposo");
                  count++;
                  continue;
                }
                if (
                  p.dayObj.day !== calendar ||
                  !p.dayObj.exercises[0].id.startsWith("ul" + day + "_") ||
                  !p.dayObj.title.startsWith(
                    [
                      "Lunedì",
                      "Martedì",
                      "Mercoledì",
                      "Giovedì",
                      "Venerdì",
                      "Sabato",
                    ][calendar - 1],
                  )
                )
                  throw Error("Rotazione");
                const zones = [...new Set(p.cIntervals.map((i) => i.z))]
                  .sort()
                  .join();
                const wanted=week===4?([2,6].includes(day)?"Z1,Z2":"Z1"):["","Z1,Z2","Z1,Z2,Z3","Z1,Z2","Z1,Z2","Z1","Z2,Z3"][day];
                const sets=p.dayObj.exercises.reduce((a,e)=>a+e.baseSets,0);
                if(p.dayObj.exercises.length!==6||sets!==18)throw Error("Volume");
                if (zones !== wanted || p.warm[0].name !== "Cyclette")
                  throw Error("Zone o riscaldamento");
                if (p.cIntervals.reduce((sum, i) => sum + i.s, 0) !== 1200)
                  throw Error("Durata cardio");
                if (
                  week === 4 &&
                  /Z[45]|Zona 2–4/.test(JSON.stringify(p.cardio))
                )
                  throw Error("Scarico");
                const expected = test.secondsToFinish();
                if (expected > 5400) throw Error("Durata oltre 90 minuti");
                if (
                  day !== 7 &&
                  (p.warm[2].name !== p.dayObj.exercises[0].variants[0].name ||
                    !p.cardio.title.includes(
                      day%2 || day===4
                        ? "Cyclette"
                        : day === 2
                          ? "Stepper"
                          : "Tapis roulant",
                    ))
                )
                  throw Error("Abbinamento seduta");
                let actual = 0;
                if (
                  !/^\d{2}:\d{2}$/.test(
                    document.querySelector("#finishAt").textContent,
                  )
                )
                  throw Error("Orario di fine");
                if (day !== 7) {
                  if (p.phase !== "WARM" || p.duration !== 480)
                    throw Error("Riscaldamento");
                  p.time = 240;
                  tickPlayer();
                  if (!promptText.includes("4 minuti"))
                    throw Error("Avviso cyclette");
                  for (let n = 1; n < 4; n++) {
                    p.time = p.warm[n].start;
                    tickPlayer();
                    if (
                      !promptText.includes(p.warm[n].name) ||
                      document.querySelector("#move").textContent !==
                        p.warm[n].name
                    )
                      throw Error("Fase riscaldamento " + n);
                  }
                  const before = test.secondsToFinish();
                  appActions.pause60();
                  if (Math.abs(test.secondsToFinish() - before - 60) > 0.001)
                    throw Error("Stima in pausa");
                  const frozen = p.time;
                  p.pauseLeft = 0;
                  tickPlayer();
                  if (p.inManualPause || p.time !== frozen)
                    throw Error("Pausa");
                }
                for (let step = 0; step < 200 && p.phase !== "DONE"; step++) {
                  if (
                    p.phase === "WORK" &&
                    day === 1 &&
                    p.exIdx === 1 &&
                    week === 1
                  ) {
                    p.time = 9 * p.period;
                    tickPlayer();
                    if (!promptText.includes("10, minimo"))
                      throw Error("Conteggio minimo");
                  }
                  if (p.phase === "REST_SET") {
                    const before = test.secondsToFinish();
                    appActions.adjRest(15);
                    if (Math.abs(test.secondsToFinish() - before - 15) > 0.001)
                      throw Error("Stima recupero");
                    appActions.adjRest(-15);
                    p.time = p.duration - 10;
                    tickPlayer();
                    if (!promptText.includes("Tra 10 secondi"))
                      throw Error("Preavviso");
                  }
                  if (
                    Math.abs(
                      actual + p.time + test.secondsToFinish() - expected,
                    ) > 0.01
                  )
                    throw Error("Stima errata " + day + " " + p.phase);
                  actual += p.duration;
                  p.time = p.duration;
                  tickPlayer();
                }
                if (Math.abs(expected - actual) > 0.01)
                  throw Error("Durata seduta " + day);
                if (
                  p.phase !== "DONE" ||
                  p.results.length !== (day === 7 ? 0 : 6)
                )
                  throw Error("Riepilogo");
                count++;
                appActions.exitDone();
              }
          }
          return count;
        });
        assert.equal(days, 56);
        await page.evaluate(() => {
          appActions.setTab("oggi");
          appActions.selectDay(6);
          appActions.startCardioOnly();
          if (test.p.phase !== "CARDIO") throw Error("Solo cardio");
          appActions.finishNow();
          appActions.exitDone();
          appActions.setTab("impostazioni");
        });
        const [download] = await Promise.all([
          page.waitForEvent("download"),
          page.click('button:has-text("Esporta JSON")'),
        ]);
        const data = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
        assert.equal(data.history.length, 55);
        assert.equal(data.upperFirst, true);
        const upload = async (data) =>
          page.setInputFiles('input[accept=".json"]', {
            name: "backup.json",
            mimeType: "application/json",
            buffer: Buffer.from(JSON.stringify(data)),
          });
        await upload({ ...data, history: null });
        await page.waitForFunction(() =>
          document
            .querySelector("#toast")
            .textContent.includes("precedenti conservati"),
        );
        assert.equal(
          await page.evaluate(
            () => JSON.parse(localStorage.postura_6d_live_v5).history.length,
          ),
          55,
        );
        await upload({ ...data, age: 41, dictate: true });
        await page.waitForFunction(() => test.state.age === 41);
        await page.reload();
        assert.deepEqual(
          await page.evaluate(() => [
            test.state.history.length,
            test.state.age,
            test.state.dictate,
          ]),
          [55, 41, false],
        );
        console.log(
          "OK · due cicli da 28 giornate, avvisi, pausa automatica, cardio, backup e ripristino",
        );
      }
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log(
      "OK · 7 giorni, timer, dettatura simulata, inserimento manuale, bozze, storico" +
        (process.env.MUSCLES_GLB ? ", 67 varianti 3D" : ""),
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
