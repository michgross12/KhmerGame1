// Little Fire Engine: gear up, drive the truck, spray the fire, and rescue a friend.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const L = ToddlerLang.t;

const GEAR = [
  { id: "hat", clip: "fire-hat", spot: { x: 50, y: 18 }, draw: drawHat, nameKm: "មួក", nameEn: "Hat" },
  { id: "coat", clip: "fire-coat", spot: { x: 50, y: 52 }, draw: drawCoat, nameKm: "អាវ", nameEn: "Coat" },
  { id: "boots", clip: "fire-boots", spot: { x: 50, y: 82 }, draw: drawBoots, nameKm: "ស្បែកជើង", nameEn: "Boots" },
];

const FLAME_SPOTS = [
  { x: 28, y: 62 },
  { x: 50, y: 48 },
  { x: 72, y: 64 },
  { x: 36, y: 44 },
  { x: 64, y: 70 },
];

const RESCUE_FRIENDS = [
  { id: "bunny", nameKm: "ទន្សាយ", nameEn: "Bunny", clip: "fire-bunny", helpClip: "fire-rescue", savedClip: "fire-saved", draw: drawBunny },
  { id: "puppy", nameKm: "ឆ្កែ", nameEn: "Dog", clip: "fire-puppy", helpClip: "fire-help-puppy", savedClip: "fire-saved-puppy", draw: drawPuppy },
  { id: "kitten", nameKm: "ឆ្មា", nameEn: "Cat", clip: "fire-kitten", helpClip: "fire-help-kitten", savedClip: "fire-saved-kitten", draw: drawKitten },
];

let soundOn = true;
let audioCtx = null;
let currentAudio = null;
let speakToken = 0;
let musicTimer = 0;
let sceneVideo = null;
let partySticker = false;
let busy = false;
let gearIndex = 0;
let worn = [];
let driveProgress = 0;
let driveGoal = 5;
let lightState = "green";
let driveStars = 0;
let flameIndex = 0;
let outFlames = [];
let ladderUp = false;
let gearOrder = [];
let flames = [];
let rescueFriend = RESCUE_FRIENDS[0];
let flyToken = 0;
let lastRescue = "";
let redStops = [2, 4];
let rescuedBook = [];

try {
  rescuedBook = JSON.parse(localStorage.getItem("fireRescued") || "[]");
  if (!Array.isArray(rescuedBook)) rescuedBook = [];
} catch (err) {
  rescuedBook = [];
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

function playSiren() {
  beep(620, 0.18, "square", 0.06);
  setTimeout(() => beep(820, 0.18, "square", 0.06), 180);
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
  const notes = [392, 494, 587, 494];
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
  if (next === "hose") renderHose();
  if (next === "rescue") renderRescue();
  if (next === "blanket") renderBlanket();
  if (next === "party") renderParty();
}

function startFire() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  partySticker = false;
  gearIndex = 0;
  worn = [];
  driveProgress = 0;
  driveGoal = [4, 5, 6][Math.floor(Math.random() * 3)];
  lightState = "green";
  driveStars = 0;
  flameIndex = 0;
  outFlames = [];
  ladderUp = false;
  gearOrder = shuffle(GEAR);
  flames = shuffle(FLAME_SPOTS).slice(0, 3).map((spot, index) => ({ id: "f" + index, spot }));
  const friends = RESCUE_FRIENDS.filter((friend) => friend.id !== lastRescue);
  rescueFriend = friends[Math.floor(Math.random() * friends.length)];
  lastRescue = rescueFriend.id;
  redStops = shuffle([1, 2, 3, 4, 5].filter((stop) => stop < driveGoal)).slice(0, 2);
  setScreen("video");
  playSceneVideo("video/fire-station.mp4", L("ឡានទឹក", "Fire"), "fire-station", () => setScreen("gear"));
}

function renderGear() {
  busy = false;
  const item = gearOrder[gearIndex];
  stage.innerHTML = `
    <div class="gear-scene">
      <button class="prompt hear-btn" id="hearGear" type="button">${L(item.nameKm, item.nameEn)}</button>
      <div class="gear-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawBearWorn()}</div>
          <div class="wear-layer" id="wearLayer"></div>
        </div>
        <div class="tool-tray" id="toolTray"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearGear"), () => speakTap(item.clip));
  paintWorn();
  const tray = document.getElementById("toolTray");
  shuffle(GEAR).forEach((gear) => {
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
  if (art) art.innerHTML = drawBearWorn();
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
  speak("fire-on");
  flyTo(btn, document.getElementById("heroStage"), needed.spot, item.draw(), () => {
    worn.push(item.id);
    paintWorn();
    gearIndex += 1;
    if (gearIndex >= gearOrder.length) {
      cheer(L("ល្អ", "Yes"));
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/fire-drive.mp4", L("ឡានទឹក", "Fire"), "fire-ready", () => setScreen("drive"));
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
      <div class="prompt drive-prompt" id="drivePrompt">${lightState === "red" ? L("ក្រហម", "Red") : L("ទៅ", "Go")}</div>
      <button class="light-btn ${lightState}" id="lightBtn" type="button">
        <span class="light-dot red"></span>
        <span class="light-dot green"></span>
      </button>
      <div class="drive-road" id="driveRoad"></div>
      <div class="drive-house" id="driveHouse">${drawHouse()}</div>
      <button class="drive-truck" id="driveTruck" type="button">${drawTruck()}</button>
      <div class="drive-meter" id="driveMeter">${L("ផ្លូវ", "Road")} ${driveProgress} / ${driveGoal} · ${L("ផ្កាយ", "Stars")} ${driveStars}</div>
      <div class="drive-controls">
        <button class="honk-btn" id="sirenBtn" type="button">${L("ស៊ីរ៉ែន", "Siren")}</button>
        <button class="go-btn${lightState === "red" ? " wait" : ""}" id="goBtn" type="button">${lightState === "red" ? L("រង់ចាំ", "Wait") : L("ទៅ", "Go")}</button>
      </div>
    </div>
  `;
  paintDrive();
  onTap(document.getElementById("sirenBtn"), (event) => honkSiren(event));
  onTap(document.getElementById("goBtn"), (event) => tapDrive(event));
  onTap(document.getElementById("driveTruck"), (event) => tapDrive(event));
  onTap(document.getElementById("lightBtn"), () => tapFireLight());
  speakSeq(lightState === "red" ? ["fire-red", "red"] : ["fire-go"]);
}

function paintDrive() {
  const truck = document.getElementById("driveTruck");
  const house = document.getElementById("driveHouse");
  const light = document.getElementById("lightBtn");
  const go = document.getElementById("goBtn");
  const prompt = document.getElementById("drivePrompt");
  const meter = document.getElementById("driveMeter");
  if (!truck) return;
  truck.style.left = 12 + driveProgress * (48 / driveGoal) + "%";
  house.style.transform = "scale(" + (1 + driveProgress * (0.6 / driveGoal)) + ")";
  light.classList.toggle("red", lightState === "red");
  light.classList.toggle("green", lightState === "green");
  go.classList.toggle("wait", lightState === "red");
  go.textContent = lightState === "red" ? L("រង់ចាំ", "Wait") : L("ទៅ", "Go");
  prompt.textContent = lightState === "red" ? L("ក្រហម", "Red") : L("ទៅ", "Go");
  meter.textContent = L("ផ្លូវ", "Road") + " " + driveProgress + " / " + driveGoal + " · " + L("ផ្កាយ", "Stars") + " " + driveStars;
}

function honkSiren(event) {
  playSiren();
  sparkle(event.clientX, event.clientY, "#ffd54a");
  const truck = document.getElementById("driveTruck");
  truck.classList.remove("siren");
  void truck.offsetWidth;
  truck.classList.add("siren");
  speak("fire-siren");
}

function tapFireLight() {
  if (lightState !== "red") {
    speak("fire-go");
    return;
  }
  lightState = "green";
  playHappy();
  speakSeq(["fire-green", "green"]);
  paintDrive();
}

function spawnFireStar() {
  const scene = document.getElementById("driveScene");
  if (!scene) return;
  const star = document.createElement("button");
  star.className = "star-pick";
  star.type = "button";
  star.style.left = 22 + Math.random() * 40 + "%";
  star.style.top = 22 + Math.random() * 20 + "%";
  star.innerHTML = drawStar();
  onTap(star, (event) => {
    driveStars += 1;
    playHappy();
    sparkle(event.clientX, event.clientY, "#ffd54a");
    speakSeq(["fire-star", "yellow", ToddlerCount.word(driveStars)].filter(Boolean));
    flyTo(star, document.getElementById("driveMeter"), { x: 50, y: 50 }, drawStar(), () => {
      star.remove();
      paintDrive();
    });
  });
  scene.appendChild(star);
}

function tapDrive(event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#8be07a");
  if (lightState === "red") {
    playBoing();
    wiggle(document.getElementById("lightBtn"));
    speakSeq(["fire-red", "red"]);
    return;
  }
  playSiren();
  driveProgress += 1;
  const truck = document.getElementById("driveTruck");
  const road = document.getElementById("driveRoad");
  road.classList.remove("rolling");
  void road.offsetWidth;
  road.classList.add("rolling");
  truck.classList.remove("bounce", "siren");
  void truck.offsetWidth;
  truck.classList.add("bounce", "siren");
  if (redStops.includes(driveProgress)) {
    lightState = "red";
    speakSeq(["fire-red", "red"]);
  } else {
    speak("fire-go");
  }
  if (driveProgress === 1 || driveProgress === driveGoal - 2) spawnFireStar();
  paintDrive();
  if (driveProgress >= driveGoal) {
    busy = true;
    playHappy();
    waitThen(() => {
      setScreen("video");
      playSceneVideo("video/fire-hose.mp4", L("ទឹក", "Water"), "fire-hose", () => setScreen("hose"));
    }, 500);
  }
}

function renderHose() {
  busy = false;
  const flame = flames[flameIndex];
  stage.innerHTML = `
    <div class="hose-scene">
      <button class="prompt hear-btn" id="hearHose" type="button">${L("ភ្លើង", "Fire")}</button>
      <div class="hose-main">
        <div class="house-stage drag-target" id="houseStage">
          <div class="house-art">${drawHouse(true)}</div>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="hoseBtn" type="button">${drawHose()}<span class="tool-name">${L("ទុយោ", "Hose")}</span></button>
          <button class="tool-btn" id="waterBtn" type="button">${drawWater()}<span class="tool-name">${L("ទឹក", "Water")}</span></button>
        </div>
      </div>
    </div>
  `;
  const house = document.getElementById("houseStage");
  flames.forEach((item, index) => {
    if (outFlames.includes(item.id)) return;
    const btn = document.createElement("button");
    btn.className = "flame-btn" + (index === flameIndex ? " next" : "");
    btn.type = "button";
    btn.style.left = item.spot.x - 8 + "%";
    btn.style.top = item.spot.y - 12 + "%";
    btn.innerHTML = drawFlame();
    house.appendChild(btn);
  });
  onTap(document.getElementById("hearHose"), () => speakTap("fire-tap-flame"));
  onDrag(document.getElementById("hoseBtn"), "#houseStage", (event) => {
    const flameBtn = document.querySelector(".flame-btn.next");
    const flame = flames[flameIndex];
    if (flameBtn && flame) tapFlame(flame, flameIndex, flameBtn, event);
    else speak("fire-hose-tool");
  });
  onDrag(document.getElementById("waterBtn"), "#houseStage", () => {
    playBoing();
    wiggle(document.getElementById("waterBtn"));
    speak("fire-tap-flame");
  });
  speak("fire-tap-flame");
}

function tapFlame(item, index, btn, event) {
  sparkle(event.clientX, event.clientY, "#7ad0ff");
  if (index !== flameIndex) {
    playBoing();
    wiggle(btn);
    speak("fire-tap-flame");
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  speakSeq(["fire-spray", "red", ToddlerCount.word(flameIndex + 1)].filter(Boolean));
  sprayStream(item.spot);
  flyTo(document.getElementById("hoseBtn"), document.getElementById("houseStage"), item.spot, drawWater(), () => {
    btn.classList.add("out");
    splashWater(item.spot);
    steamPuff(item.spot);
    outFlames.push(item.id);
    flameIndex += 1;
    const house = document.getElementById("houseStage");
    if (house) house.classList.add("saved-" + outFlames.length);
    if (flameIndex >= flames.length) {
      cheer(L("ល្អ", "Yes"));
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/fire-rescue.mp4", L(rescueFriend.nameKm, rescueFriend.nameEn), rescueFriend.helpClip, () => setScreen("rescue"));
      }, 0);
      return;
    }
    waitThen(renderHose, 0);
  });
}

function renderRescue() {
  busy = false;
  const prompt = ladderUp
    ? L(rescueFriend.nameKm, rescueFriend.nameEn)
    : L("ជណ្ដើរ", "Ladder");
  stage.innerHTML = `
    <div class="rescue-scene">
      <button class="prompt hear-btn" id="hearRescue" type="button">${prompt}</button>
      <div class="rescue-main">
        <div class="house-stage drag-target" id="houseStage">
          <div class="house-art">${drawHouse(false)}</div>
          ${ladderUp ? `<div class="ladder-up">${drawLadder()}</div>` : ""}
          <button class="window-btn${ladderUp ? " next" : ""}" id="bunnyBtn" type="button">${rescueFriend.draw()}</button>
          ${ladderUp ? `<div class="safe-spot drag-target" id="safeSpot"></div>` : ""}
        </div>
        <div class="tool-tray">
          <button class="tool-btn${ladderUp ? " used" : " next"}" id="ladderBtn" type="button">${drawLadder()}<span class="tool-name">${L("ជណ្ដើរ", "Ladder")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearRescue"), () => speakTap(ladderUp ? rescueFriend.clip : "fire-ladder"));
  if (ladderUp) onDrag(document.getElementById("bunnyBtn"), "#safeSpot", (event) => saveBunny(event));
  else onTap(document.getElementById("bunnyBtn"), (event) => saveBunny(event));
  onDrag(document.getElementById("ladderBtn"), "#houseStage", (event) => raiseLadder(event));
  speak(ladderUp ? rescueFriend.clip : "fire-ladder");
}

function raiseLadder(event) {
  if (busy) return;
  if (ladderUp) {
    playBoing();
    speak(rescueFriend.clip);
    return;
  }
  busy = true;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  playHappy();
  speak("fire-ladder");
  flyTo(document.getElementById("ladderBtn"), document.getElementById("houseStage"), { x: 50, y: 62 }, drawLadder(), () => {
    ladderUp = true;
    waitThen(renderRescue, 0);
  });
}

function saveBunny(event) {
  if (!ladderUp) {
    playBoing();
    wiggle(document.getElementById("ladderBtn"));
    speak("fire-ladder");
    return;
  }
  if (busy) return;
  busy = true;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  playHappy();
  speak(rescueFriend.savedClip);
  if (!rescuedBook.includes(rescueFriend.id)) {
    rescuedBook.push(rescueFriend.id);
    localStorage.setItem("fireRescued", JSON.stringify(rescuedBook));
  }
  flyTo(document.getElementById("bunnyBtn"), document.getElementById("houseStage"), { x: 50, y: 82 }, rescueFriend.draw(), () => {
    waitThen(() => setScreen("blanket"), 0);
  });
}

function drawBlanket() {
  return pic("blanket");
}

function renderBlanket() {
  busy = false;
  stage.innerHTML = `
    <div class="rescue-scene">
      <button class="prompt hear-btn" id="hearBlanket" type="button">${L("ភួយ", "Blanket")}</button>
      <div class="rescue-main">
        <div class="house-stage drag-target" id="houseStage">
          <div class="house-art">${drawHouse(false)}</div>
          <button class="window-btn" id="friendSafe" type="button">${rescueFriend.draw()}</button>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="blanketBtn" type="button">${drawBlanket()}<span class="tool-name">${L("ភួយ", "Blanket")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearBlanket"), () => speakTap("fire-blanket"));
  onDrag(document.getElementById("blanketBtn"), "#houseStage", (event) => {
    if (busy) return;
    busy = true;
    sparkle(event.clientX, event.clientY, "#7ad0ff");
    playHappy();
    speak("fire-blanket");
    flyTo(document.getElementById("blanketBtn"), document.getElementById("houseStage"), { x: 50, y: 70 }, drawBlanket(), () => {
      const friend = document.getElementById("friendSafe");
      if (friend) friend.innerHTML = pic(rescueFriend.id + "-blanket");
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/fire-safe.mp4", L("សុវត្ថិភាព", "Safe"), "fire-safe", () => {
          setScreen("video");
          playSceneVideo("video/fire-party.mp4", L("ពិធី", "Party"), "fire-party", () => setScreen("party"));
        });
      }, 800);
    });
  });
  speak("fire-blanket");
}

function renderParty() {
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("fire", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
  } else {
    ToddlerIntro.bye(speak);
  }
}

function splashWater(spot) {
  const house = document.getElementById("houseStage");
  if (!house) return;
  const splash = document.createElement("div");
  splash.className = "water-splash";
  splash.style.left = spot.x + "%";
  splash.style.top = spot.y + "%";
  house.appendChild(splash);
  setTimeout(() => splash.remove(), 700);
}

function steamPuff(spot) {
  const house = document.getElementById("houseStage");
  if (!house) return;
  const steam = document.createElement("div");
  steam.className = "steam-puff";
  steam.style.left = spot.x + "%";
  steam.style.top = spot.y - 8 + "%";
  house.appendChild(steam);
  setTimeout(() => steam.remove(), 800);
}

function sprayStream(spot) {
  const house = document.getElementById("houseStage");
  if (!house) return;
  const stream = document.createElement("div");
  stream.className = "water-stream";
  stream.style.left = "8%";
  stream.style.top = "78%";
  stream.style.setProperty("--tx", spot.x - 8 + "%");
  stream.style.setProperty("--ty", spot.y - 78 + "%");
  house.appendChild(stream);
  setTimeout(() => stream.remove(), 760);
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
function drawBear() { return pic("bear"); }
function drawBearWorn() {
  const parts = ["hat", "coat", "boots"].filter((id) => worn.includes(id));
  return pic(parts.length ? "bear-" + parts.join("-") : "bear");
}
function drawBunny() { return pic("bunny-plain"); }
function drawPuppy() { return pic("puppy"); }
function drawKitten() { return pic("kitten"); }
function drawHat() { return pic("fire-hat"); }
function drawCoat() { return pic("fire-coat"); }
function drawBoots() { return pic("boots"); }
function drawHose() { return pic("hose"); }
function drawWater() { return pic("drop"); }
function drawStar() { return pic("star"); }
function drawFlame() { return pic("flame"); }
function drawLadder() { return pic("ladder"); }
function drawTruck() { return pic("fire-truck"); }
function drawHouse(withFire) { return pic(withFire ? "house-fire" : "house"); }

function paintChrome() {
  document.getElementById("startTitle").textContent = L("ឡានទឹក", "Fire");
  document.getElementById("startLabel").textContent = L("លេង", "Play");
  document.getElementById("gameTitle").textContent = L("ឡានទឹក", "Fire");
  homeBtn.textContent = L("ឡានទឹក", "Fire");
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
  ToddlerIntro.start({ game: "fire", play: speak, done: startFire });
});

onTap(homeBtn, () => {
  playBoing();
  startFire();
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
