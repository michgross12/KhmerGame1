// Little Christmas: decorate the tree, wrap presents, then fly the sleigh and deliver gifts.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const snow = document.getElementById("snow");
const settingsBtn = document.getElementById("settingsBtn");
const L = ToddlerLang.t;

const ORNAMENT_POOL = [
  { id: "star", name: "ផ្កាយ", nameEn: "Star", clip: "xmas-star", color: "yellow", spot: { x: 50, y: 24 }, draw: drawStar },
  { id: "ball", name: "បាល់", nameEn: "Ball", clip: "xmas-ball", color: "red", spot: { x: 42, y: 48 }, draw: () => drawBall("#ff5a6a") },
  { id: "candy", name: "ស្ករគ្រាប់", nameEn: "Candy", clip: "xmas-candy", color: "red", spot: { x: 64, y: 54 }, draw: drawCandy },
  { id: "light", name: "ភ្លើង", nameEn: "Light", clip: "xmas-light", color: "yellow", spot: { x: 42, y: 70 }, draw: drawLight },
  { id: "bell", name: "កណ្ដឹង", nameEn: "Bell", clip: "xmas-bell", color: "yellow", spot: { x: 58, y: 78 }, draw: drawBell },
  { id: "snow", name: "ព្រិល", nameEn: "Snowflake", clip: "xmas-snow", color: "blue", spot: { x: 36, y: 40 }, draw: drawSnow },
  { id: "cane", name: "ស្ករ", nameEn: "Cane", clip: "xmas-cane", color: "red", spot: { x: 68, y: 42 }, draw: drawCandy },
  { id: "sock", name: "ស្រោមជើង", nameEn: "Stocking", clip: "xmas-sock", color: "red", spot: { x: 50, y: 62 }, draw: drawSock },
];

const WRAP_STEPS = [
  { id: "paper", name: "ក្រដាស", nameEn: "Paper", clip: "xmas-paper", draw: drawPaper },
  { id: "ribbon", name: "ខ្សែបូ", nameEn: "Ribbon", clip: "xmas-ribbon", draw: drawRibbon },
  { id: "bow", name: "បូ", nameEn: "Bow", clip: "xmas-bow", draw: drawBow },
];

const HOUSE_POOL = [
  { id: "bunny", name: "ទន្សាយ", nameEn: "Bunny", clip: "xmas-bunny" },
  { id: "puppy", name: "ឆ្កែ", nameEn: "Dog", clip: "xmas-puppy" },
  { id: "kitten", name: "ឆ្មា", nameEn: "Cat", clip: "xmas-kitten" },
  { id: "bear", name: "ខ្លាឃ្មុំ", nameEn: "Bear", clip: "xmas-bear" },
  { id: "duck", name: "ទា", nameEn: "Duck", clip: "xmas-duck" },
];

const GIFT_COLOR_POOL = ["#ff5a6a", "#4aa3ff", "#5ad36a", "#ffd54a", "#c9a0ff"];

let soundOn = true;
let audioCtx = null;
let currentAudio = null;
let speakToken = 0;
let musicTimer = 0;
let screen = "tree";
let sceneVideo = null;
let partySticker = false;
let busy = false;
let hung = [];
let ornamentIndex = 0;
let wrapIndex = 0;
let wrapStep = 0;
let wrapped = [];
let houseIndex = 0;
let delivered = [];
let ornaments = [];
let houses = [];
let giftColors = [];
let ornamentBook = [];
let flyToken = 0;

try {
  ornamentBook = JSON.parse(localStorage.getItem("xmasOrnaments") || "[]");
  if (!Array.isArray(ornamentBook)) ornamentBook = [];
} catch (err) {
  ornamentBook = [];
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

function hush() {
  speakToken += 1;
  if (window.ToddlerSay) ToddlerSay.stop();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

function startMusic() {
  if (!soundOn || musicTimer) return;
  const notes = [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659];
  let index = 0;
  musicTimer = setInterval(() => {
    if (!soundOn) return;
    beep(notes[index % notes.length], 0.18, "sine", 0.016);
    index += 1;
  }, 420);
}

function stopMusic() {
  if (!musicTimer) return;
  clearInterval(musicTimer);
  musicTimer = 0;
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

function onTap(el, handler) {
  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (window.ToddlerFlow && ToddlerFlow.locked() && el.id !== "homeBtn" && el.id !== "settingsBtn") return;
    event.preventDefault();
    handler(event);
  });
}

function onDrag(btn, target, handler) {
  const zone = typeof target === "string" ? document.querySelector(target) : target;
  if (zone) zone.classList.add("drag-target");
  ToddlerDrag.bind(btn, {
    target: zone,
    drop: handler,
    miss: () => {
      playBoing();
      wiggle(btn);
    },
  });
}

function sparkle(x, y, color) {
  for (let i = 0; i < 8; i += 1) {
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

function bounce(el) {
  el.classList.remove("bounce");
  void el.offsetWidth;
  el.classList.add("bounce");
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
  screen = next;
  homeBtn.classList.toggle("hidden", next === "video");
  stopSceneVideo();
  busy = false;
  if (next === "video") stage.innerHTML = "";
  if (next === "tree") renderTree();
  if (next === "star") renderStarTop();
  if (next === "wrap") renderWrap();
  if (next === "sleigh") renderSleigh();
  if (next === "party") renderParty();
}

function startChristmas() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  partySticker = false;
  hung = [];
  ornamentIndex = 0;
  wrapIndex = 0;
  wrapStep = 0;
  wrapped = [];
  houseIndex = 0;
  delivered = [];
  ornaments = shuffle(ORNAMENT_POOL).slice(0, 5);
  houses = shuffle(HOUSE_POOL).slice(0, 3);
  giftColors = shuffle(GIFT_COLOR_POOL).slice(0, 3);
  setScreen("video");
  playSceneVideo("video/christmas-morning.mp4", L("ណូអែល", "Christmas"), "xmas-morning", () => setScreen("tree"));
}

function renderTree() {
  busy = false;
  const ornament = ornaments[ornamentIndex];
  stage.innerHTML = `
    <div class="tree-scene">
      <button class="prompt hear-btn" id="hearTree" type="button">${L(ornament.name, ornament.nameEn)}</button>
      <div class="tree-main">
        <div class="tree-stage drag-target glow-${hung.length}" id="treeStage">
          <div class="tree-art">${drawTree()}</div>
          <div class="hang-layer" id="hangLayer"></div>
        </div>
        <div class="tool-tray" id="toolTray"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearTree"), () => speakTap(ornament.clip));
  paintHangs();
  paintOrnaments();
  speak(ornament.clip);
}

function paintHangs() {
  const art = document.querySelector("#treeStage .tree-art");
  if (art) art.innerHTML = drawTree();
  const layer = document.getElementById("hangLayer");
  if (!layer) return;
  layer.innerHTML = hung.map((id) => {
    const item = ORNAMENT_POOL.find((entry) => entry.id === id);
    if (!item) return "";
    return `<span class="hang" style="left:${item.spot.x}%;top:${item.spot.y}%">${item.draw()}</span>`;
  }).join("");
}

function paintOrnaments() {
  const tray = document.getElementById("toolTray");
  tray.innerHTML = "";
  const needed = ornaments[ornamentIndex];
  const choices = shuffle([needed, ...shuffle(ORNAMENT_POOL.filter((item) => item.id !== needed.id && !hung.includes(item.id))).slice(0, 3)]);
  choices.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (item.id === needed.id ? " next" : "");
    btn.type = "button";
    btn.innerHTML = `${item.draw()}<span class="tool-name">${L(item.name, item.nameEn)}</span>`;
    onDrag(btn, "#treeStage", (event) => useOrnament(item, btn, event));
    tray.appendChild(btn);
  });
}

function useOrnament(item, btn, event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffe27a");
  const needed = ornaments[ornamentIndex];
  if (item.id !== needed.id) {
    playBoing();
    wiggle(btn);
    speak(needed.clip);
    return;
  }
  busy = true;
  playHappy();
  speakSeq(["xmas-hang", ToddlerCount.word(ornamentIndex + 1), needed.color].filter(Boolean));
  flyTo(btn, document.getElementById("treeStage"), needed.spot, item.draw(), () => {
    hung.push(item.id);
    if (!ornamentBook.includes(item.id)) {
      ornamentBook.push(item.id);
      localStorage.setItem("xmasOrnaments", JSON.stringify(ornamentBook));
    }
    paintHangs();
    ornamentIndex += 1;
    if (ornamentIndex >= ornaments.length) {
      cheer(L("ល្អ", "Yes"));
      waitThen(() => setScreen("star"), 700);
      return;
    }
    paintOrnaments();
    waitThen(renderTree, 0);
  });
}

function renderStarTop() {
  busy = false;
  stage.innerHTML = `
    <div class="tree-scene">
      <button class="prompt hear-btn" id="hearStar" type="button">${L("ផ្កាយ", "Star")}</button>
      <div class="tree-main">
        <div class="tree-stage drag-target glow-5" id="treeStage">
          <div class="tree-art">${drawTree()}</div>
          <div class="hang-layer" id="hangLayer"></div>
        </div>
        <div class="tool-tray">
          <button class="tool-btn next" id="starBtn" type="button">${drawStar()}<span class="tool-name">${L("ផ្កាយ", "Star")}</span></button>
        </div>
      </div>
    </div>
  `;
  paintHangs();
  onTap(document.getElementById("hearStar"), () => speakTap("xmas-star-top"));
  onDrag(document.getElementById("starBtn"), "#treeStage", (event) => {
    if (busy) return;
    busy = true;
    sparkle(event.clientX, event.clientY, "#ffe27a");
    playHappy();
    speak("xmas-star");
    flyTo(document.getElementById("starBtn"), document.getElementById("treeStage"), { x: 50, y: 16 }, drawStar(), () => {
      const art = document.querySelector("#treeStage .tree-art");
      if (art) art.innerHTML = pic("tree-star");
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/tree-lights.mp4", L("ដើមឈើ", "Tree"), "xmas-tree-done", () => setScreen("wrap"));
      }, 800);
    });
  });
  speak("xmas-star-top");
}

function renderWrap() {
  busy = false;
  const step = WRAP_STEPS[wrapStep];
  stage.innerHTML = `
    <div class="wrap-scene">
      <button class="prompt hear-btn" id="hearWrap" type="button">${L(step.name, step.nameEn)}</button>
      <div class="wrap-main">
        <div class="gift-stage drag-target" id="giftStage">
          <div class="gift-art">${drawGift()}</div>
        </div>
        <div class="tool-tray" id="toolTray"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearWrap"), () => speakTap(step.clip));
  const tray = document.getElementById("toolTray");
  shuffle(WRAP_STEPS).forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (item.id === step.id ? " next" : "");
    btn.type = "button";
    btn.innerHTML = `${item.draw()}<span class="tool-name">${L(item.name, item.nameEn)}</span>`;
    onDrag(btn, "#giftStage", (event) => useWrap(item, btn, event));
    tray.appendChild(btn);
  });
  const giftColor = ToddlerColor.idForHex(giftColors[wrapIndex]);
  speakSeq([step.clip, giftColor].filter(Boolean));
}

function useWrap(item, btn, event) {
  if (busy) return;
  sparkle(event.clientX, event.clientY, "#ffd0d6");
  const needed = WRAP_STEPS[wrapStep];
  if (item.id !== needed.id) {
    playBoing();
    wiggle(btn);
    speak(needed.clip);
    return;
  }
  busy = true;
  playHappy();
  speak("xmas-wrap-ok");
  flyTo(btn, document.getElementById("giftStage"), { x: 50, y: 52 }, item.draw(), () => {
    wrapped.push(item.id);
    const giftArt = document.querySelector("#giftStage .gift-art");
    if (giftArt) giftArt.innerHTML = drawGift();
    wrapStep += 1;
    if (wrapStep < WRAP_STEPS.length) {
      waitThen(() => {
        renderWrap();
        const gift = document.getElementById("giftStage");
        if (gift) gift.classList.add("bounce");
      }, 0);
      return;
    }
    wrapIndex += 1;
    wrapStep = 0;
    wrapped = [];
    if (wrapIndex >= 3) {
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/wrap-presents.mp4", L("អំណោយ", "Present"), "xmas-wrap-done", () => {
          setScreen("video");
          playSceneVideo("video/santa-sleigh.mp4", L("តាណូអែល", "Santa"), "xmas-santa", () => setScreen("sleigh"));
        });
      }, 800);
      return;
    }
    waitThen(renderWrap, 700);
  });
}

function renderSleigh() {
  busy = false;
  const house = houses[houseIndex];
  stage.innerHTML = `
    <div class="sleigh-scene">
      <div class="prompt sleigh-prompt">${house ? L(house.name, house.nameEn) : L("អំណោយ", "Present")}</div>
      <div class="sleigh-craft" id="sleighCraft" style="left:${8 + houseIndex * 22}%">${drawSleigh()}</div>
      <button class="tool-btn next" id="giftDrag" type="button">${drawGift()}<span class="tool-name">${L("អំណោយ", "Present")}</span></button>
      <div class="house-row" id="houseRow"></div>
      <button class="go-btn" id="goBtn" type="button">${L("ទៅ", "Go")}</button>
    </div>
  `;
  const row = document.getElementById("houseRow");
  houses.forEach((item, index) => {
    const btn = document.createElement("button");
    btn.className = "house-card" + (delivered.includes(item.id) ? " done" : "") + (index === houseIndex ? " next" : "");
    btn.type = "button";
    btn.innerHTML = `${drawHouse(item.id, delivered.includes(item.id))}<span>${L(item.name, item.nameEn)}</span>`;
    row.appendChild(btn);
  });
  onDrag(document.getElementById("giftDrag"), ".house-card", (event) => {
    const btn = [...document.querySelectorAll(".house-card")].find((card) => {
      const box = card.getBoundingClientRect();
      return event.clientX >= box.left - 20 && event.clientX <= box.right + 20 && event.clientY >= box.top - 20 && event.clientY <= box.bottom + 20;
    });
    if (!btn) {
      playBoing();
      return;
    }
    const index = [...document.querySelectorAll(".house-card")].indexOf(btn);
    tapHouse(houses[index], index, btn, event);
  });
  onTap(document.getElementById("goBtn"), () => {
    playHappy();
    speak("xmas-go");
    const craft = document.getElementById("sleighCraft");
    craft.style.left = 8 + Math.min(houseIndex, 2) * 28 + "%";
    craft.classList.remove("fly");
    void craft.offsetWidth;
    craft.classList.add("fly");
    bounce(craft);
  });
  if (house) speak(house.clip);
}

function tapHouse(item, index, btn, event) {
  sparkle(event.clientX, event.clientY, "#ffe27a");
  if (index !== houseIndex) {
    playBoing();
    wiggle(btn);
    speak(houses[houseIndex].clip);
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  speakSeq(["xmas-deliver", ToddlerCount.word(houseIndex + 1)].filter(Boolean));
  const craft = document.getElementById("sleighCraft");
  craft.style.left = 8 + index * 28 + "%";
  craft.classList.add("fly");
  flyTo(craft, btn, { x: 50, y: 40 }, drawPaper(), () => {
    delivered.push(item.id);
    btn.classList.add("lit");
    houseIndex += 1;
    if (houseIndex >= houses.length) {
      waitThen(() => {
        setScreen("video");
        playSceneVideo("video/deliver-gifts.mp4", L("ផ្ទះ", "Home"), "xmas-delivered", () => {
          setScreen("video");
          playSceneVideo("video/christmas-party.mp4", L("ណូអែល", "Christmas"), "xmas-party", () => setScreen("party"));
        });
      }, 0);
      return;
    }
    waitThen(renderSleigh, 0);
  });
}

function renderParty() {
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("christmas", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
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

function drawTree() {
  return pic("tree-dark");
}
function drawStar() { return pic("star"); }
function drawBall() { return pic("ball"); }
function drawCandy() { return pic("candy"); }
function drawLight() { return pic("xmas-light"); }
function drawSnow() { return pic("snow"); }
function drawSock() { return pic("sock"); }
function drawBell() { return pic("bell"); }
function drawPaper() { return pic("paper"); }
function drawRibbon() { return pic("ribbon"); }
function drawBow() { return pic("bow"); }
function drawGift() {
  if (wrapped.includes("bow")) return pic("gift");
  if (wrapped.includes("ribbon")) return pic("gift-ribbon");
  if (wrapped.includes("paper")) return pic("gift-paper");
  return pic("gift-box");
}
function drawSleigh() { return pic("sleigh"); }
function drawHouse(friend) {
  if (friend === "bunny") return pic("bunny-plain");
  if (friend === "puppy") return pic("puppy");
  if (friend === "bear") return pic("bear");
  if (friend === "duck") return pic("duck");
  if (friend === "kitten") return pic("kitten");
  return pic("house");
}
function drawBear() { return pic("bear"); }
function drawBunny() { return pic("bunny-plain"); }
function drawPuppy() { return pic("puppy"); }
function drawKitten() { return pic("kitten"); }

function makeSnow() {
  for (let i = 0; i < 28; i += 1) {
    const flake = document.createElement("div");
    flake.className = "flake";
    flake.style.left = Math.random() * 100 + "%";
    flake.style.animationDuration = 6 + Math.random() * 8 + "s";
    flake.style.animationDelay = -Math.random() * 8 + "s";
    snow.appendChild(flake);
  }
}

onTap(startBtn, () => {
  if (startGate.classList.contains("gone")) return;
  unlockAudio();
  playHappy();
  startMusic();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "christmas", play: speak, done: startChristmas });
});

onTap(homeBtn, () => {
  playBoing();
  startChristmas();
});

onTap(settingsBtn, () => ToddlerLang.openSettings());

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

function paintChristmasChrome() {
  settingsBtn.textContent = ToddlerLang.settingsLabel();
  document.querySelector(".start-title").textContent = L("ណូអែល", "Christmas");
  document.querySelector(".start-label").textContent = L("លេង", "Play");
  document.querySelector("h1").textContent = L("ណូអែល", "Christmas");
  homeBtn.textContent = L("ណូអែល", "Christmas");
  document.querySelector(".games-link").textContent = "Games";
}
paintChristmasChrome();

document.addEventListener("contextmenu", (event) => event.preventDefault());
makeSnow();
