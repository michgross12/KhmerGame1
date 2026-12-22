// Little Superhero: put on a cape and mask, fly, and help friends. Gentle helping, no fighting.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const L = ToddlerLang.t;

let soundOn = true;
let currentAudio = null;
let speakToken = 0;
let worn = [];
let partySticker = false;
let sceneVideo = null;

const GEAR = [
  { id: "cape", art: "hero-cape", word: "cape", clip: "hero-cape" },
  { id: "mask", art: "hero-mask", word: "mask", clip: "hero-mask" },
];

function beep(freq, dur, type, gain) {
  if (!soundOn) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.value = gain;
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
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
      btn.classList.remove("wiggle");
      void btn.offsetWidth;
      btn.classList.add("wiggle");
    },
  });
}

function sparkle(x, y) {
  for (let i = 0; i < 8; i += 1) {
    const spark = document.createElement("div");
    spark.className = "spark";
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    spark.style.background = "#fff";
    spark.style.setProperty("--dx", Math.round(Math.random() * 140 - 70) + "px");
    spark.style.setProperty("--dy", Math.round(Math.random() * 140 - 70) + "px");
    burst.appendChild(spark);
    setTimeout(() => spark.remove(), 700);
  }
}

function teach(wordId, clip) {
  ToddlerVocab.show(wordId);
  speak(clip);
}

function heroArt() {
  if (worn.includes("cape") && worn.includes("mask")) return "hero-bunny";
  if (worn.includes("mask")) return "hero-mask";
  if (worn.includes("cape")) return "hero-cape";
  return "bunny-plain";
}

function stopSceneVideo() {
  if (!sceneVideo) return;
  ToddlerVideo.stop(sceneVideo);
  sceneVideo = null;
}

function playSceneVideo(src, caption, clip, next) {
  stopSceneVideo();
  homeBtn.classList.add("hidden");
  stage.innerHTML = "";
  sceneVideo = ToddlerVideo.play({
    host: stage,
    src,
    caption,
    skipText: L("បន្ត", "Skip"),
    yesText: L("ល្អ", "Yes"),
    speak: () => speak(clip),
    speakTap: (tapClip) => speakTap(tapClip),
    playHappy,
    next: () => {
      sceneVideo = null;
      homeBtn.classList.remove("hidden");
      next();
    },
  });
}

function startHero() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  worn = [];
  partySticker = false;
  stopSceneVideo();
  homeBtn.classList.remove("hidden");
  playSceneVideo("video/hero-ready.mp4", L("វីរបុរស", "Hero"), "hero-cape", renderGear);
}

function renderGear() {
  const next = GEAR.find((item) => !worn.includes(item.id));
  if (!next) return;
  stage.innerHTML = `
    <div class="gear-scene">
      <div class="prompt">${L(ToddlerVocab.word(next.word).km, ToddlerVocab.word(next.word).en)}</div>
      <div class="gear-main">
        <div class="hero-stage drag-target" id="heroBody">
          <div class="hero-art">${pic(heroArt())}</div>
        </div>
        <div class="tool-tray">
          ${GEAR.map((item) => `
            <button class="tool-btn${item.id === next.id ? " next" : ""}${worn.includes(item.id) ? " used" : ""}" data-id="${item.id}" type="button">
              ${pic(item.art)}
              <span class="tool-name">${L(ToddlerVocab.word(item.word).km, ToddlerVocab.word(item.word).en)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    </div>
  `;
  speak(next.clip);
  stage.querySelectorAll("[data-id]").forEach((btn) => {
    onDrag(btn, "#heroBody", (event) => {
      const item = GEAR.find((entry) => entry.id === btn.dataset.id);
      sparkle(event.clientX, event.clientY);
      if (item.id !== next.id) {
        playBoing();
        btn.classList.add("wiggle");
        speak(next.clip);
        return;
      }
      worn.push(item.id);
      playHappy();
      ToddlerVocab.show(item.word);
      speakSeq(["word-" + item.word, item.id === "cape" ? "red" : "blue"].filter(Boolean));
      if (worn.length >= GEAR.length) waitThen(() => playSceneVideo("video/hero-fly.mp4", L("ហោះ", "Fly"), "hero-fly", renderFly), 1200);
      else waitThen(renderGear, 900);
    });
  });
}

function renderFly() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ហោះ", "Fly")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="skyTarget">
          <span class="hero-art">${pic("pick-hero")}</span>
        </div>
        <button class="tool-btn next" id="flyBtn" type="button">
          ${pic("hero-bunny")}
          <span class="tool-name">${L("ហោះ", "Fly")}</span>
        </button>
      </div>
    </div>
  `;
  speak("hero-fly");
  onDrag(document.getElementById("flyBtn"), "#skyTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("fly", "word-fly");
    waitThen(() => playSceneVideo("video/hero-puppy.mp4", L("ឆ្កែ", "Dog"), "hero-puppy", renderPuppy), 1400);
  });
}

function renderPuppy() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ឆ្កែ", "Dog")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="puppyTarget">
          <span class="hero-art">${pic("puppy")}</span>
        </div>
        <button class="tool-btn next" id="puppyCape" type="button">
          ${pic("hero-cape")}
          <span class="tool-name">${L("អាវគ្រប", "Cape")}</span>
        </button>
      </div>
    </div>
  `;
  speak("hero-puppy");
  onDrag(document.getElementById("puppyCape"), "#puppyTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    ToddlerVocab.show("dog");
    speakSeq(["word-dog", "one"]);
    waitThen(() => playSceneVideo("video/hero-kitten.mp4", L("ឆ្មា", "Cat"), "hero-kitten", renderKitten), 1400);
  });
}

function renderKitten() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ឆ្មា", "Cat")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="kittenTarget">
          <span class="hero-art">${pic("kitten")}</span>
        </div>
        <button class="tool-btn next" id="kittenCape" type="button">
          ${pic("hero-cape")}
          <span class="tool-name">${L("អាវគ្រប", "Cape")}</span>
        </button>
      </div>
    </div>
  `;
  speak("hero-kitten");
  onDrag(document.getElementById("kittenCape"), "#kittenTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    ToddlerVocab.show("cat");
    speakSeq(["word-cat", "two"]);
    waitThen(() => playSceneVideo("video/hero-wave.mp4", L("គ្រវីដៃ", "Wave"), "hero-wave", renderWave), 1400);
  });
}

function renderWave() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("គ្រវីដៃ", "Wave")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="waveTarget">
          <span class="hero-art">${pic("hero-bunny")}</span>
        </div>
        <button class="tool-btn next" id="waveBtn" type="button">
          ${pic("hello")}
          <span class="tool-name">${L("គ្រវីដៃ", "Wave")}</span>
        </button>
      </div>
    </div>
  `;
  speak("hero-wave");
  onDrag(document.getElementById("waveBtn"), "#waveTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("happy", "word-happy");
    waitThen(renderParty, 1400);
  });
}

function renderParty() {
  stopSceneVideo();
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("hero", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
  } else {
    ToddlerIntro.bye(speak);
  }
}

function paintChrome() {
  document.getElementById("startTitle").textContent = L("វីរបុរស", "Hero");
  document.getElementById("startLabel").textContent = L("លេង", "Play");
  document.getElementById("gameTitle").textContent = L("វីរបុរស", "Hero");
  homeBtn.textContent = L("វីរបុរស", "Hero");
  document.querySelector(".games-link").textContent = "Games";
  settingsBtn.textContent = ToddlerLang.settingsLabel();
}

paintChrome();

onTap(startBtn, () => {
  if (startGate.classList.contains("gone")) return;
  playHappy();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "hero", play: speak, done: startHero });
});

onTap(homeBtn, () => {
  playBoing();
  startHero();
});

onTap(settingsBtn, () => ToddlerLang.openSettings());

ToddlerLang.setSoundControl({
  isOn: () => soundOn,
  toggle: () => {
    soundOn = !soundOn;
    if (!soundOn) hush();
  },
});

document.addEventListener("contextmenu", (event) => event.preventDefault());
