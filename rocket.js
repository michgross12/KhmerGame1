// Little Rocket: suit up, fuel the rocket, fly through the stars, and hop on the moon.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const L = ToddlerLang.t;

const GEAR = [
  { id: "helmet", clip: "rocket-helmet", spot: { x: 50, y: 20 }, draw: drawHelmet, nameKm: "មួក", nameEn: "Helmet" },
  { id: "suit", clip: "rocket-suit", spot: { x: 50, y: 54 }, draw: drawSuit, nameKm: "ឈុត", nameEn: "Suit" },
  { id: "boots", clip: "rocket-boots", spot: { x: 50, y: 82 }, draw: drawBoots, nameKm: "ស្បែកជើង", nameEn: "Boots" },
];

const STAR_SPOTS = [
  { x: 38, y: 28 },
  { x: 62, y: 42 },
  { x: 48, y: 64 },
  { x: 74, y: 30 },
  { x: 28, y: 48 },
  { x: 70, y: 58 },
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
let fuel = 0;
let countLeft = 3;
let starIndex = 0;
let caught = [];
let hops = 0;
let flagPlanted = false;
let gearOrder = [];
let stars = [];
let rocks = 0;
let rockSpots = [];
let rockColors = [];
let moonRocks = 0;
let flyToken = 0;

try {
  moonRocks = Number(localStorage.getItem("rocketMoonRocks") || "0") || 0;
} catch (err) {
  moonRocks = 0;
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

function playBoost() {
  beep(140, 0.22, "sawtooth", 0.05);
  setTimeout(() => beep(220, 0.18, "sawtooth", 0.04), 80);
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
  const notes = [523, 659, 784, 659, 587, 523];
  let index = 0;
  musicTimer = setInterval(() => {
    if (!soundOn) return;
    beep(notes[index % notes.length], 0.16, "sine", 0.014);
    index += 1;
  }, 440);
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
  if (next === "fuel") renderFuel();
  if (next === "count") renderCount();
  if (next === "space") renderSpace();
  if (next === "moon") renderMoon();
  if (next === "wave") renderWave();
  if (next === "party") renderParty();
}

function startRocket() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  partySticker = false;
  gearIndex = 0;
  worn = [];
  fuel = 0;
  countLeft = 3;
  starIndex = 0;
  caught = [];
  hops = 0;
  flagPlanted = false;
  rocks = 0;
  gearOrder = shuffle(GEAR);
  stars = shuffle(STAR_SPOTS).slice(0, 4).map((spot, index) => ({ id: "s" + index, spot }));
  rockSpots = shuffle([
    { x: 28, y: 62 },
    { x: 50, y: 70 },
    { x: 72, y: 60 },
    { x: 40, y: 48 },
  ]).slice(0, 3);
  rockColors = shuffle(["#ff5a5a", "#ffd54a", "#4aa3ff", "#5ad36a", "#b07cff"]).slice(0, 3);
  setScreen("video");
  playSceneVideo("video/rocket-ready.mp4", L("រ៉ុក្កែត", "Rocket"), "rocket-ready", () => setScreen("gear"));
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
  shuffle(GEAR).forEach((gear) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (gear.id === item.id ? " next" : "");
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
  speak("rocket-on");
  flyTo(btn, document.getElementById("heroStage"), needed.spot, item.draw(), () => {
    worn.push(item.id);
    paintWorn();
    gearIndex += 1;
    if (gearIndex >= gearOrder.length) {
      cheer(L("ល្អ", "Yes"));
      waitThen(() => setScreen("fuel"), 800);
      return;
    }
    waitThen(renderGear, 0);
  });
}

function renderFuel() {
  busy = false;
  stage.innerHTML = `
    <div class="fuel-scene">
      <button class="prompt hear-btn" id="hearFuel" type="button">${L("ប្រេង", "Fuel")}</button>
      <div class="fuel-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawRocket(fuel)}</div>
          <div class="fuel-gauge"><span style="width:${fuel * 33}%"></span></div>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="fuelBtn" type="button">${drawFuel()}<span class="tool-name">${L("ប្រេង", "Fuel")}</span></button>
          <button class="tool-btn" id="snackBtn" type="button">${drawStar()}<span class="tool-name">${L("ផ្កាយ", "Star")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearFuel"), () => speakTap("rocket-fuel"));
  onDrag(document.getElementById("fuelBtn"), "#heroStage", (event) => addFuel(event));
  onDrag(document.getElementById("snackBtn"), "#heroStage", () => {
    playBoing();
    wiggle(document.getElementById("snackBtn"));
    speak("rocket-fuel");
  });
  speak("rocket-fuel");
}

function addFuel(event) {
  if (busy) return;
  busy = true;
  sparkle(event.clientX, event.clientY, "#ffd54a");
  playBoost();
  speakSeq(["rocket-fuel-ok", ToddlerCount.word(fuel + 1)].filter(Boolean));
  const rocket = document.querySelector("#heroStage .hero-art");
  if (rocket) {
    rocket.classList.remove("rumble");
    void rocket.offsetWidth;
    rocket.classList.add("rumble");
  }
  flyTo(document.getElementById("fuelBtn"), document.getElementById("heroStage"), { x: 50, y: 70 }, drawFuel(), () => {
    fuel += 1;
    puffSmoke();
    if (fuel >= 3) {
      waitThen(() => setScreen("count"), 0);
      return;
    }
    waitThen(renderFuel, 0);
  });
}

function puffSmoke() {
  const stageEl = document.getElementById("heroStage") || document.getElementById("countRocket");
  if (!stageEl) return;
  const puff = document.createElement("div");
  puff.className = "smoke-puff";
  stageEl.appendChild(puff);
  setTimeout(() => puff.remove(), 700);
}

function renderCount() {
  busy = false;
  stage.innerHTML = `
    <div class="party count-party">
      <div id="countRocket" class="count-rocket rumble">${drawRocket(3)}</div>
      <button class="prompt hear-btn count-num" id="countBtn" type="button">${countLeft}</button>
      <div class="prompt">${L("រាប់", "Count")}</div>
    </div>
  `;
  onTap(document.getElementById("countBtn"), (event) => tapCount(event));
  speak(countLeft === 3 ? "rocket-three" : countLeft === 2 ? "rocket-two" : "rocket-one");
}

function tapCount(event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  playHappy();
  playBoost();
  puffSmoke();
  countLeft -= 1;
  if (countLeft <= 0) {
    busy = true;
    speak("rocket-blast");
    waitThen(() => {
      setScreen("video");
      playSceneVideo("video/rocket-launch.mp4", L("ហោះ", "Fly"), "rocket-blast", () => {
        setScreen("video");
        playSceneVideo("video/rocket-space.mp4", L("ផ្កាយ", "Star"), "rocket-space", () => setScreen("space"));
      });
    }, 400);
    return;
  }
  waitThen(renderCount, 0);
}

function renderSpace() {
  busy = false;
  const star = stars[starIndex];
  stage.innerHTML = `
    <div class="space-scene" id="spaceScene">
      <div class="prompt space-prompt">${L("ផ្កាយ", "Star")}</div>
      <div class="space-moon" id="spaceMoon" style="transform:scale(${0.4 + starIndex * 0.18})">${drawMoon(false)}</div>
      <div class="space-rocket drag-target" id="spaceRocket" style="left:${8 + starIndex * 16}%">${drawRocket(3)}</div>
    </div>
  `;
  const scene = document.getElementById("spaceScene");
  stars.forEach((item, index) => {
    if (caught.includes(item.id)) return;
    const btn = document.createElement("button");
    btn.className = "star-btn" + (index === starIndex ? " next" : "");
    btn.type = "button";
    btn.style.left = item.spot.x + "%";
    btn.style.top = item.spot.y + "%";
    btn.innerHTML = drawStar();
    onDrag(btn, "#spaceRocket", (event) => tapStar(item, index, btn, event));
    scene.appendChild(btn);
  });
  speak("rocket-star");
}

function tapStar(item, index, btn, event) {
  sparkle(event.clientX, event.clientY, "#ffd54a");
  if (index !== starIndex) {
    playBoing();
    wiggle(btn);
    speak("rocket-star");
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  playBoost();
  speakSeq(["rocket-got-star", "yellow", ToddlerCount.word(starIndex + 1)].filter(Boolean));
  const rocket = document.getElementById("spaceRocket");
  if (rocket) {
    rocket.style.left = item.spot.x - 8 + "%";
    rocket.style.bottom = 70 - item.spot.y + "%";
    rocket.classList.add("boost");
  }
  flyTo(btn, document.getElementById("spaceRocket"), { x: 50, y: 40 }, drawStar(), () => {
    caught.push(item.id);
    starIndex += 1;
    if (starIndex >= stars.length) {
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/rocket-moon.mp4", L("ព្រះច័ន្ទ", "Moon"), "rocket-moon", () => setScreen("moon"));
      }, 0);
      return;
    }
    waitThen(renderSpace, 0);
  });
}

function renderMoon() {
  busy = false;
  const prompt = !flagPlanted
    ? L("ទង់", "Flag")
    : rocks < 3
      ? L("ថ្ម", "Rock")
      : L("លោត", "Hop");
  stage.innerHTML = `
    <div class="moon-scene">
      <button class="prompt hear-btn" id="hearMoon" type="button">${prompt}</button>
      <div class="moon-main">
        <div class="hero-stage drag-target" id="heroStage">
          <div class="hero-art">${drawMoon(flagPlanted)}</div>
          <div class="footprints" id="footprints">${"<span></span>".repeat(hops)}</div>
          <button class="window-btn${flagPlanted && rocks >= 3 ? " next" : ""} drag-target" id="moonBunny" type="button">${drawBunny(true)}</button>
          <div id="rockLayer"></div>
        </div>
        <div class="tool-tray">
          <button class="tool-btn${flagPlanted ? "" : " next"}" id="flagBtn" type="button">${drawFlag()}<span class="tool-name">${L("ទង់", "Flag")}</span></button>
          <button class="tool-btn${flagPlanted && rocks >= 3 ? " next" : ""}" id="hopBtn" type="button">${drawBunny(true)}<span class="tool-name">${L("លោត", "Hop")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearMoon"), () => speakTap(!flagPlanted ? "rocket-flag" : rocks < 3 ? "rocket-rock" : "rocket-hop"));
  onDrag(document.getElementById("flagBtn"), "#heroStage", (event) => plantFlag(event));
  onDrag(document.getElementById("hopBtn"), "#moonBunny", (event) => hopBunny(event));
  if (flagPlanted && rocks < 3) paintRocks();
  speak(!flagPlanted ? "rocket-flag" : rocks < 3 ? "rocket-rock" : "rocket-hop");
}

function paintRocks() {
  const layer = document.getElementById("rockLayer");
  if (!layer) return;
  rockSpots.forEach((spot, index) => {
    if (index < rocks) return;
    const btn = document.createElement("button");
    btn.className = "star-btn" + (index === rocks ? " next" : "");
    btn.type = "button";
    btn.style.left = spot.x + "%";
    btn.style.top = spot.y + "%";
    btn.innerHTML = drawRock(rockColors[index]);
    onDrag(btn, "#moonBunny", (event) => tapRock(index, btn, event));
    layer.appendChild(btn);
  });
}

function tapRock(index, btn, event) {
  sparkle(event.clientX, event.clientY, "#d9dde8");
  if (index !== rocks) {
    playBoing();
    wiggle(btn);
    speak("rocket-rock");
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  speakSeq(["rocket-rock-ok", ToddlerColor.idForHex(rockColors[index]), ToddlerCount.word(index + 1)].filter(Boolean));
  flyTo(btn, document.getElementById("heroStage"), { x: 28, y: 78 }, drawRock(rockColors[index]), () => {
    rocks += 1;
    moonRocks += 1;
    localStorage.setItem("rocketMoonRocks", String(moonRocks));
    waitThen(renderMoon, 0);
  });
}

function plantFlag(event) {
  if (busy) return;
  if (flagPlanted) {
    playBoing();
    speak("rocket-hop");
    return;
  }
  busy = true;
  sparkle(event.clientX, event.clientY, "#ffd54a");
  playHappy();
  speak("rocket-flag-ok");
  flyTo(document.getElementById("flagBtn"), document.getElementById("heroStage"), { x: 72, y: 62 }, drawFlag(), () => {
    flagPlanted = true;
    waitThen(renderMoon, 0);
  });
}

function hopBunny(event) {
  if (!flagPlanted) {
    playBoing();
    wiggle(document.getElementById("flagBtn"));
    speak("rocket-flag");
    return;
  }
  if (rocks < 3) {
    playBoing();
    speak("rocket-rock");
    return;
  }
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#fff");
  playBoing();
  hops += 1;
  const bunny = document.getElementById("moonBunny");
  bunny.classList.remove("bounce");
  void bunny.offsetWidth;
  bunny.classList.add("bounce");
  const prints = document.getElementById("footprints");
  if (prints) prints.innerHTML += "<span></span>";
  const dust = document.createElement("div");
  dust.className = "moon-dust";
  document.getElementById("heroStage").appendChild(dust);
  setTimeout(() => dust.remove(), 600);
  speak("rocket-hop");
  if (hops >= 3) {
    busy = true;
    waitThen(() => setScreen("wave"), 500);
  }
}

function renderWave() {
  busy = false;
  stage.innerHTML = `
    <div class="moon-scene">
      <button class="prompt hear-btn" id="hearWave" type="button">${L("គ្រវីដៃ", "Wave")}</button>
      <div class="moon-main">
        <div class="hero-stage" id="heroStage">
          <div class="hero-art">${drawMoon(true)}</div>
          <button class="window-btn next drag-target" id="waveBunny" type="button">${drawBunny(true)}</button>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="waveBtn" type="button">${pic("hello")}<span class="tool-name">${L("គ្រវីដៃ", "Wave")}</span></button>
        </div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearWave"), () => speakTap("rocket-wave"));
  const wave = (event) => {
    if (busy) return;
    busy = true;
    sparkle(event.clientX, event.clientY, "#fff");
    playHappy();
    speak("rocket-wave");
    const bunny = document.getElementById("waveBunny");
    bunny.classList.add("bounce");
    waitThen(() => {
      setScreen("video");
      playSceneVideo("video/rocket-home.mp4", L("ផ្ទះ", "Home"), "rocket-home", () => setScreen("party"));
    }, 700);
  };
  onDrag(document.getElementById("waveBtn"), "#waveBunny", wave);
  speak("rocket-wave");
}


function renderParty() {
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("rocket", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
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
function drawBunny(suited) { return pic(suited ? "bunny-wear-helmet-suit-boots" : "bunny-plain"); }
function drawBunnyWorn() {
  const parts = ["helmet", "suit", "boots"].filter((id) => worn.includes(id));
  return pic(parts.length ? "bunny-wear-" + parts.join("-") : "bunny-plain");
}
function drawHelmet() { return pic("bunny-helmet"); }
function drawSuit() { return pic("bunny-suit"); }
function drawBoots() { return pic("space-boots"); }
function drawFuel() { return pic("fuel"); }
function drawStar() { return pic("star"); }
function drawRock() { return pic("rock"); }
function drawFlag() { return pic("flag"); }
function drawRocket(level) { return pic(level > 0 ? "rocket-fuel" : "rocket"); }
function drawMoon(flagged) { return pic(flagged ? "moon-flag" : "moon"); }

function paintChrome() {
  document.getElementById("startTitle").textContent = L("រ៉ុក្កែត", "Rocket");
  document.getElementById("startLabel").textContent = L("លេង", "Play");
  document.getElementById("gameTitle").textContent = L("រ៉ុក្កែត", "Rocket");
  homeBtn.textContent = L("រ៉ុក្កែត", "Rocket");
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
  ToddlerIntro.start({ game: "rocket", play: speak, done: startRocket });
});

onTap(homeBtn, () => {
  playBoing();
  startRocket();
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
