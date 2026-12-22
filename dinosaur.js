// Little Dinosaurs: gear up, drive the jeep, hatch eggs, feed the babies, and play.
// Each visit shuffles the gear, the babies, and the food so a replay is a new nest.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const L = ToddlerLang.t;

const GEAR_POOL = [
  { id: "hat", clip: "dino-hat", spot: { x: 50, y: 18 }, draw: drawHat, nameKm: "មួក", nameEn: "Hat" },
  { id: "pack", clip: "dino-pack", spot: { x: 50, y: 54 }, draw: drawPack, nameKm: "កាបូប", nameEn: "Backpack" },
  { id: "boots", clip: "dino-boots", spot: { x: 50, y: 82 }, draw: drawBoots, nameKm: "ស្បែកជើង", nameEn: "Boots" },
];

const DINO_POOL = [
  { id: "long", clip: "dino-long", food: "leaf", color: "#5cbc4a", nameKm: "កវែង", nameEn: "Long" },
  { id: "orange", clip: "dino-orange", food: "berry", color: "#ff9a3c", nameKm: "ទឹកក្រូច", nameEn: "Orange" },
  { id: "blue", clip: "dino-blue", food: "flower", color: "#4aa3ff", nameKm: "ខៀវ", nameEn: "Blue" },
  { id: "purple", clip: "dino-purple", food: "apple", color: "#b07cff", nameKm: "ស្វាយ", nameEn: "Purple" },
  { id: "yellow", clip: "dino-yellow", food: "leaf", color: "#ffd54a", nameKm: "លឿង", nameEn: "Yellow" },
];

const FOODS = {
  leaf: { id: "leaf", clip: "dino-leaf", nameKm: "ស្លឹក", nameEn: "Leaf", draw: drawLeaf },
  berry: { id: "berry", clip: "dino-berry", nameKm: "ផ្លែឈើ", nameEn: "Fruit", draw: drawBerry },
  flower: { id: "flower", clip: "dino-flower", nameKm: "ផ្កា", nameEn: "Flower", draw: drawFlower },
  apple: { id: "apple", clip: "dino-apple", nameKm: "ផ្លែប៉ោម", nameEn: "Apple", draw: drawApple },
};

let soundOn = true;
let audioCtx = null;
let currentAudio = null;
let speakToken = 0;
let musicTimer = 0;
let sceneVideo = null;
let partySticker = false;
let busy = false;
let gearOrder = [];
let gearIndex = 0;
let worn = [];
let driveProgress = 0;
let driveGoal = 5;
let driveStars = 0;
let jeepColor = "#ffd54a";
let brushCount = 0;
let nest = [];
let feedOrder = [];
let flyToken = 0;
let hatched = [];
let feedIndex = 0;
let fed = [];
let stomped = [];
let hugged = [];
let nestBook = [];

try {
  nestBook = JSON.parse(localStorage.getItem("dinoNestBook") || "[]");
  if (!Array.isArray(nestBook)) nestBook = [];
} catch (err) {
  nestBook = [];
}

function shuffle(list) {
  return list
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map((entry) => entry.item);
}

function unlockAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function beep(freq, duration, type, volume) {
  if (!soundOn) return;
  unlockAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.value = freq;
  gain.gain.value = volume || 0.1;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.stop(audioCtx.currentTime + duration);
}

function playHappy() {
  beep(523, 0.12, "sine", 0.1);
  setTimeout(() => beep(659, 0.12, "sine", 0.1), 90);
  setTimeout(() => beep(784, 0.18, "sine", 0.1), 180);
  if (window.ToddlerFun) {
    ToddlerFun.star();
    ToddlerFun.yay();
  }
}

function playBoing() {
  beep(220, 0.16, "square", 0.05);
  setTimeout(() => beep(330, 0.16, "square", 0.04), 70);
  if (window.ToddlerFun) ToddlerFun.oops();
}

function playRoar() {
  beep(140, 0.18, "sawtooth", 0.06);
  setTimeout(() => beep(110, 0.22, "sawtooth", 0.05), 120);
}

function hush() {
  speakToken += 1;
  if (window.ToddlerSay) ToddlerSay.stop();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

function speak(clip) {
  speakSeq([clip]);
}

function speakTap(clip) {
  if (window.ToddlerSay && ToddlerSay.speakTap) ToddlerSay.speakTap(clip);
  else speak(clip);
}

function speakSeq(clips) {
  if (!soundOn) return;
  const clip = window.ToddlerSay ? ToddlerSay.oneClip(clips) : (clips || []).filter(Boolean)[0];
  if (!clip) return;
  if (window.ToddlerSay) {
    ToddlerSay.speakClip(clip);
    return;
  }
  currentAudio = new Audio(ToddlerLang.voiceUrl(clip));
  currentAudio.play().catch(() => {});
}

function waitThen(fn, ms) {
  if (window.ToddlerFlow) return ToddlerFlow.wait(fn, ms || 0);
  if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(fn, ms || 0);
  else setTimeout(fn, ms || 0);
}

function startMusic() {
  if (!soundOn || musicTimer) return;
  const notes = [392, 494, 587, 494, 440, 392];
  let index = 0;
  musicTimer = setInterval(() => {
    if (!soundOn) return;
    beep(notes[index % notes.length], 0.16, "sine", 0.014);
    index += 1;
  }, 460);
}

function stopMusic() {
  if (!musicTimer) return;
  clearInterval(musicTimer);
  musicTimer = 0;
}

function onTap(el, handler) {
  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (window.ToddlerFlow && ToddlerFlow.locked() && el.id !== "homeBtn" && el.id !== "settingsBtn") return;
    event.preventDefault();
    handler(event);
  });
}

function onDrag(btn, target, handler) {
  ToddlerDrag.bind(btn, {
    target,
    drop: handler,
    miss: () => {
      playBoing();
      wiggle(btn);
    },
  });
}

function sparkle(x, y, color) {
  for (let i = 0; i < 10; i += 1) {
    const spark = document.createElement("div");
    spark.className = "spark";
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    spark.style.background = color || "#fff";
    spark.style.setProperty("--dx", Math.round(Math.random() * 160 - 80) + "px");
    spark.style.setProperty("--dy", Math.round(Math.random() * 160 - 80) + "px");
    burst.appendChild(spark);
    setTimeout(() => spark.remove(), 700);
  }
}

function cheer(text) {
  const el = document.createElement("div");
  el.className = "cheer";
  el.textContent = text;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function wiggle(el) {
  el.classList.remove("wiggle");
  void el.offsetWidth;
  el.classList.add("wiggle");
}

function stopSceneVideo() {
  if (!sceneVideo) return;
  ToddlerVideo.stop(sceneVideo);
  sceneVideo = null;
}

function playSceneVideo(src, caption, clip, next) {
  stopSceneVideo();
  sceneVideo = ToddlerVideo.play({
    host: stage,
    src,
    caption,
    skipText: L("បន្ត", "Skip"),
    yesText: L("ល្អ", "Yes"),
    speak: () => speak(clip),
    speakTap: (clip) => speakTap(clip),
    playHappy,
    cheer,
    next,
  });
}

function setScreen(next) {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  flyToken += 1;
  homeBtn.classList.toggle("hidden", next === "video");
  stopSceneVideo();
  busy = false;
  if (next === "video") stage.innerHTML = "";
  if (next === "gear") renderGear();
  if (next === "drive") renderDrive();
  if (next === "dig") renderDig();
  if (next === "hatch") renderHatch();
  if (next === "feed") renderFeed();
  if (next === "play") renderPlay();
  if (next === "hug") renderHug();
  if (next === "party") renderParty();
}

function startDino() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  partySticker = false;
  gearOrder = shuffle(GEAR_POOL);
  gearIndex = 0;
  worn = [];
  driveProgress = 0;
  driveGoal = [4, 5, 6][Math.floor(Math.random() * 3)];
  driveStars = 0;
  jeepColor = shuffle(["#ffd54a", "#4aa3ff", "#ff5a5a", "#5ad36a", "#b07cff"])[0];
  brushCount = 0;
  nest = shuffle(DINO_POOL).slice(0, 3);
  feedOrder = shuffle(nest);
  hatched = [];
  feedIndex = 0;
  fed = [];
  stomped = [];
  hugged = [];
  setScreen("video");
  playSceneVideo("video/dino-valley.mp4", L("ដាយណូស័រ", "Dinosaur"), "dino-valley", () => setScreen("gear"));
}

function renderGear() {
  busy = false;
  const item = gearOrder[gearIndex];
  stage.innerHTML = `
    <div class="gear-scene">
      <button class="prompt hear-btn" id="hearGear" type="button">${L(item.nameKm, item.nameEn)}</button>
      <div class="gear-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawBunnyWorn()}</div>
          <div class="wear-layer" id="wearLayer"></div>
        </div>
        <div class="tool-tray" id="toolTray"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearGear"), () => speakTap(item.clip));
  paintWorn();
  const tray = document.getElementById("toolTray");
  shuffle(GEAR_POOL).forEach((gear) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (gear.id === item.id ? " next" : "") + (worn.includes(gear.id) ? " used" : "");
    btn.type = "button";
    btn.innerHTML = `${gear.draw()}<span class="tool-name">${L(gear.nameKm, gear.nameEn)}</span>`;
    onDrag(btn, "#heroStage", (event) => useGear(gear, btn, event));
    tray.appendChild(btn);
  });
  speak(item.clip);
}

function paintWorn() {
  const art = document.querySelector("#heroStage .hero-art");
  if (art) art.innerHTML = drawBunnyWorn();
  const layer = document.getElementById("wearLayer");
  if (layer) layer.innerHTML = "";
}

function useGear(item, btn, event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  const needed = gearOrder[gearIndex];
  if (item.id !== needed.id) {
    playBoing();
    wiggle(btn);
    speak(needed.clip);
    return;
  }
  busy = true;
  playHappy();
  speak("dino-on");
  flyTo(btn, document.getElementById("heroStage"), needed.spot, item.draw(), () => {
    worn.push(item.id);
    paintWorn();
    gearIndex += 1;
    if (gearIndex >= gearOrder.length) {
      cheer(L("ល្អ", "Yes"));
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/dino-drive.mp4", L("ឡាន", "Jeep"), "dino-drive", () => setScreen("drive"));
      }, 800);
      return;
    }
    waitThen(renderGear, 0);
  });
}

function renderDrive() {
  busy = false;
  stage.innerHTML = `
    <div class="drive-scene" id="driveScene">
      <div class="prompt drive-prompt">${L("ទៅ", "Go")}</div>
      <div class="drive-hill">${drawLongNeck("#5cbc4a")}</div>
      <button class="drive-jeep" id="driveJeep" type="button">${drawJeep(jeepColor)}</button>
      <div class="drive-meter" id="driveMeter">${L("ផ្លូវ", "Road")} ${driveProgress} / ${driveGoal} · ${L("ផ្កាយ", "Stars")} ${driveStars}</div>
      <div class="drive-controls">
        <button class="honk-btn" id="roarBtn" type="button">${L("គ្រហឹម", "Roar")}</button>
        <button class="go-btn" id="goBtn" type="button">${L("ទៅ", "Go")}</button>
      </div>
    </div>
  `;
  paintDrive();
  onTap(document.getElementById("roarBtn"), (event) => {
    sparkle(event.clientX, event.clientY, "#ffe27a");
    playRoar();
    speak("dino-roar");
  });
  onTap(document.getElementById("goBtn"), (event) => tapDrive(event));
  onTap(document.getElementById("driveJeep"), (event) => tapDrive(event));
  speakSeq(["dino-go", ToddlerColor.idForHex(jeepColor)].filter(Boolean));
}

function paintDrive() {
  const jeep = document.getElementById("driveJeep");
  const meter = document.getElementById("driveMeter");
  if (!jeep) return;
  jeep.style.left = 10 + driveProgress * (58 / driveGoal) + "%";
  if (meter) meter.textContent = L("ផ្លូវ", "Road") + " " + driveProgress + " / " + driveGoal + " · " + L("ផ្កាយ", "Stars") + " " + driveStars;
}

function tapDrive(event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  playHappy();
  driveProgress += 1;
  speak("dino-go");
  if (driveProgress === Math.floor(driveGoal / 2) || driveProgress === driveGoal - 1) spawnDriveStar();
  paintDrive();
  const jeep = document.getElementById("driveJeep");
  if (jeep) {
    jeep.classList.remove("bounce");
    void jeep.offsetWidth;
    jeep.classList.add("bounce");
  }
  if (driveProgress >= driveGoal) {
    busy = true;
    waitThen(() => {
      setScreen("video");
      playSceneVideo("video/dino-dig.mp4", L("ពង", "Egg"), "dino-dig", () => setScreen("dig"));
    }, 400);
  }
}

function spawnDriveStar() {
  const scene = document.getElementById("driveScene");
  if (!scene) return;
  const star = document.createElement("button");
  star.className = "star-pick";
  star.type = "button";
  star.style.left = 22 + Math.random() * 46 + "%";
  star.style.top = 24 + Math.random() * 22 + "%";
  star.innerHTML = drawStar();
  onTap(star, (event) => {
    driveStars += 1;
    playHappy();
    speak("dino-star");
    sparkle(event.clientX, event.clientY, "#ffd54a");
    star.remove();
    paintDrive();
  });
  scene.appendChild(star);
}

function renderDig() {
  busy = false;
  stage.innerHTML = `
    <div class="dig-scene">
      <button class="prompt hear-btn" id="hearDig" type="button">${L("ច្រាស", "Brush")}</button>
      <div class="dig-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawNest(brushCount)}</div>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="brushBtn" type="button">${drawBrush()}<span class="tool-name">${L("ច្រាស", "Brush")}</span></button>
          <button class="tool-btn" id="leafBtn" type="button">${drawLeaf()}<span class="tool-name">${L("ស្លឹក", "Leaf")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearDig"), () => speakTap("dino-brush"));
  onDrag(document.getElementById("brushBtn"), "#heroStage", (event) => tapBrush(event));
  onDrag(document.getElementById("leafBtn"), "#heroStage", () => {
    playBoing();
    wiggle(document.getElementById("leafBtn"));
    speak("dino-brush");
  });
  speak("dino-brush");
}

function tapBrush(event) {
  if (busy) return;
  busy = true;
  sparkle(event.clientX, event.clientY, "#e0a85a");
  playHappy();
  speak("dino-brush-ok");
  const puff = document.createElement("div");
  puff.className = "dirt-puff";
  puff.style.left = 30 + brushCount * 18 + "%";
  puff.style.top = "58%";
  document.getElementById("heroStage").appendChild(puff);
  flyTo(document.getElementById("brushBtn"), document.getElementById("heroStage"), { x: 40 + brushCount * 12, y: 62 }, drawBrush(), () => {
    brushCount += 1;
    if (brushCount >= 3) {
      waitThen(() => setScreen("hatch"), 0);
      return;
    }
    waitThen(renderDig, 0);
  });
}

function renderHatch() {
  busy = false;
  stage.innerHTML = `
    <div class="hatch-scene">
      <div class="prompt">${L("ពង", "Egg")}</div>
      <div class="hero-stage drag-target" id="nestTarget">${drawNest(3)}</div>
      <div class="egg-row" id="eggRow"></div>
    </div>
  `;
  const row = document.getElementById("eggRow");
  nest.forEach((dino) => {
    const btn = document.createElement("button");
    btn.className = "egg-btn" + (hatched.includes(dino.id) ? " hatched" : " next");
    btn.type = "button";
    btn.innerHTML = hatched.includes(dino.id) ? drawBaby(dino) : drawEgg(dino.color);
    onDrag(btn, "#nestTarget", (event) => tapEgg(dino, btn, event));
    row.appendChild(btn);
  });
  speak("dino-egg");
}

function tapEgg(dino, btn, event) {
  sparkle(event.clientX, event.clientY, "#ffe27a");
  if (hatched.includes(dino.id)) {
    playBoing();
    speak(dino.clip);
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  playRoar();
  speakSeq(["dino-hatch", ToddlerColor.idForHex(dino.color), ToddlerCount.word(hatched.length + 1)].filter(Boolean));
  btn.classList.add("bounce");
  waitThen(() => {
    hatched.push(dino.id);
    if (!nestBook.includes(dino.id)) {
      nestBook.push(dino.id);
      localStorage.setItem("dinoNestBook", JSON.stringify(nestBook));
    }
    if (hatched.length >= nest.length) {
      setScreen("video");
      playSceneVideo("video/dino-hatch.mp4", L("ពង", "Egg"), "dino-hatch", () => setScreen("feed"));
      return;
    }
    renderHatch();
  }, 280);
}

function renderFeed() {
  busy = false;
  const dino = feedOrder[feedIndex];
  const food = FOODS[dino.food];
  stage.innerHTML = `
    <div class="feed-scene">
      <button class="prompt hear-btn" id="hearFeed" type="button">${L("អាហារ", "Food")}</button>
      <div class="feed-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawBaby(dino)}</div>
        </div>
        <div class="tool-tray" id="toolTray"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearFeed"), () => speakTap("dino-feed"));
  const tray = document.getElementById("toolTray");
  const extras = shuffle(Object.values(FOODS).filter((item) => item.id !== food.id)).slice(0, 3);
  shuffle([food, ...extras]).forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (item.id === food.id ? " next" : "");
    btn.type = "button";
    btn.innerHTML = `${item.draw()}<span class="tool-name">${L(item.nameKm, item.nameEn)}</span>`;
    onDrag(btn, "#heroStage", (event) => tapFood(item, btn, event));
    tray.appendChild(btn);
  });
  speak(dino.clip);
}

function tapFood(item, btn, event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  const dino = feedOrder[feedIndex];
  if (item.id !== dino.food) {
    playBoing();
    wiggle(btn);
    speak("dino-feed");
    return;
  }
  busy = true;
  playHappy();
  speakSeq(["dino-yum", ToddlerCount.word(feedIndex + 1)].filter(Boolean));
  flyTo(btn, document.getElementById("heroStage"), { x: 50, y: 58 }, item.draw(), () => {
    const art = document.querySelector("#heroStage .hero-art");
    if (art) art.innerHTML = pic("dino-" + dino.id + "-eat");
    fed.push(dino.id);
    feedIndex += 1;
    waitThen(() => {
      if (feedIndex >= feedOrder.length) {
        setScreen("video");
        playSceneVideo("video/dino-feed.mp4", L("ឆ្ងាញ់", "Yummy"), "dino-yum", () => setScreen("play"));
        return;
      }
      renderFeed();
    }, 800);
  });
}

function renderPlay() {
  busy = false;
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ដាយណូស័រ", "Dinosaur")}</div>
      <div class="drag-board">
        <div class="dino-row" id="dinoRow"></div>
        <button class="tool-btn next" id="stompBtn" type="button">${pic("footprint")}<span class="tool-name">${L("ដាយណូស័រ", "Dinosaur")}</span></button>
      </div>
    </div>
  `;
  const row = document.getElementById("dinoRow");
  nest.forEach((dino) => {
    const btn = document.createElement("button");
    btn.className = "dino-btn drag-target" + (stomped.includes(dino.id) ? " stomped" : " next");
    btn.type = "button";
    btn.dataset.id = dino.id;
    btn.innerHTML = drawBaby(dino);
    row.appendChild(btn);
  });
  onDrag(document.getElementById("stompBtn"), ".dino-btn", (event) => {
    const btn = [...document.querySelectorAll(".dino-btn")].find((card) => {
      const box = card.getBoundingClientRect();
      return event.clientX >= box.left - 20 && event.clientX <= box.right + 20 && event.clientY >= box.top - 20 && event.clientY <= box.bottom + 20;
    });
    const dino = nest.find((item) => btn && item.id === btn.dataset.id);
    if (!dino || !btn) {
      playBoing();
      return;
    }
    tapDino(dino, btn, event);
  });
  speak("dino-play");
}

function tapDino(dino, btn, event) {
  sparkle(event.clientX, event.clientY, "#ffe27a");
  playRoar();
  speak("dino-stomp");
  btn.classList.remove("bounce");
  void btn.offsetWidth;
  btn.classList.add("bounce");
  if (stomped.includes(dino.id) || busy) return;
  stomped.push(dino.id);
  btn.classList.remove("next");
  btn.classList.add("stomped");
  if (stomped.length >= nest.length) {
    busy = true;
    waitThen(() => setScreen("hug"), 400);
  }
}

function renderHug() {
  busy = false;
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ឱប", "Hug")}</div>
      <div class="drag-board">
        <div class="dino-row" id="dinoRow"></div>
        <button class="tool-btn next" id="hugBtn" type="button">${pic("heart")}<span class="tool-name">${L("ឱប", "Hug")}</span></button>
      </div>
    </div>
  `;
  const row = document.getElementById("dinoRow");
  nest.forEach((dino) => {
    const btn = document.createElement("button");
    btn.className = "dino-btn drag-target" + (hugged.includes(dino.id) ? " stomped" : " next");
    btn.type = "button";
    btn.dataset.id = dino.id;
    btn.innerHTML = drawBaby(dino);
    row.appendChild(btn);
  });
  onDrag(document.getElementById("hugBtn"), ".dino-btn", (event) => {
    const btn = [...document.querySelectorAll(".dino-btn")].find((card) => {
      const box = card.getBoundingClientRect();
      return event.clientX >= box.left - 20 && event.clientX <= box.right + 20 && event.clientY >= box.top - 20 && event.clientY <= box.bottom + 20;
    });
    const dino = nest.find((item) => btn && item.id === btn.dataset.id);
    if (!dino || !btn) {
      playBoing();
      return;
    }
    tapHug(dino, btn, event);
  });
  speak("dino-hug");
}

function tapHug(dino, btn, event) {
  sparkle(event.clientX, event.clientY, "#ff8ab5");
  playHappy();
  speak("dino-hug");
  btn.classList.remove("bounce");
  void btn.offsetWidth;
  btn.classList.add("bounce");
  if (hugged.includes(dino.id) || busy) return;
  hugged.push(dino.id);
  btn.classList.remove("next");
  btn.classList.add("stomped");
  if (hugged.length >= nest.length) {
    busy = true;
    waitThen(() => {
      setScreen("video");
      playSceneVideo("video/dino-party.mp4", L("ពិធី", "Party"), "dino-party", () => setScreen("party"));
    }, 400);
  }
}

function renderParty() {
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("dino", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
  } else {
    ToddlerIntro.bye(speak);
  }
}

function flyTo(fromEl, toEl, spot, art, done) {
  if (!fromEl || !toEl) return;
  const mine = flyToken;
  const from = fromEl.getBoundingClientRect();
  const to = toEl.getBoundingClientRect();
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width * (spot.x / 100);
  const endY = to.top + to.height * (spot.y / 100);
  const flyer = document.createElement("div");
  flyer.className = "fly-piece";
  flyer.innerHTML = art;
  document.body.appendChild(flyer);
  const started = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - started) / 760);
    const ease = 1 - Math.pow(1 - t, 3);
    const x = startX + (endX - startX) * ease;
    const y = startY + (endY - startY) * ease - Math.sin(Math.PI * ease) * 100;
    flyer.style.left = x - 44 + "px";
    flyer.style.top = y - 44 + "px";
    flyer.style.transform = "scale(" + (1.15 - 0.25 * ease) + ") rotate(" + (-16 + 22 * ease) + "deg)";
    if (t < 1) {
      requestAnimationFrame(tick);
      return;
    }
    flyer.remove();
    if (mine !== flyToken) return;
    done();
  };
  requestAnimationFrame(tick);
}

function icon(inner) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
}
function sceneSvg(inner) {
  return `<svg viewBox="0 0 220 240" aria-hidden="true">${inner}</svg>`;
}
function drawBunny() { return pic("bunny-plain"); }
function drawBunnyWorn() {
  const parts = ["hat", "pack", "boots"].filter((id) => worn.includes(id));
  if (!parts.length) return pic("bunny-plain");
  const key = parts.join("-");
  return pic(key === "boots" ? "bunny-dino-boots-on" : "bunny-dino-" + key);
}
function drawHat() { return pic("hat"); }
function drawPack() { return pic("pack"); }
function drawBoots() { return pic("dino-boots"); }
function drawBrush() { return pic("brush"); }
function drawLeaf() { return pic("leaf"); }
function drawBerry() { return pic("berry"); }
function drawFlower() { return pic("flower"); }
function drawApple() { return pic("apple"); }
function drawStar() { return pic("star"); }
function drawJeep() { return pic("jeep"); }
function drawEgg() { return pic("egg"); }
function drawNest() { return pic("nest"); }
function drawLongNeck() { return pic("dino-long"); }
function drawBaby(dino) {
  if (!dino || dino.id === "long") return pic("dino-long");
  if (dino.id === "orange") return pic("dino-orange");
  if (dino.id === "blue") return pic("dino-blue");
  if (dino.id === "purple") return pic("dino-purple");
  if (dino.id === "yellow") return pic("dino-yellow");
  return pic("dino-long");
}

function paintChrome() {
  document.getElementById("startTitle").textContent = L("ដាយណូស័រ", "Dinosaurs");
  document.getElementById("startLabel").textContent = L("លេង", "Play");
  document.getElementById("gameTitle").textContent = L("ដាយណូស័រ", "Dinosaurs");
  homeBtn.textContent = L("ដាយណូស័រ", "Dinosaurs");
  document.querySelector(".games-link").textContent = "Games";
  settingsBtn.textContent = ToddlerLang.settingsLabel();
}

paintChrome();

onTap(startBtn, () => {
  if (startGate.classList.contains("gone")) return;
  unlockAudio();
  playHappy();
  startMusic();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "dino", play: speak, done: startDino });
});

onTap(homeBtn, () => {
  playBoing();
  startDino();
});

ToddlerLang.setSoundControl({
  isOn: () => soundOn,
  toggle: () => {
    soundOn = !soundOn;
    if (!soundOn) {
      hush();
      stopMusic();
    } else {
      startMusic();
    }
  },
});

onTap(settingsBtn, () => ToddlerLang.openSettings());

document.addEventListener("contextmenu", (event) => event.preventDefault());
