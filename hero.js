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
}

function playBoing() {
  beep(220, 0.16, "square", 0.05);
  setTimeout(() => beep(330, 0.16, "square", 0.04), 70);
}

function hush() {
  speakToken += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

function speak(clip) {
  if (!soundOn) return;
  hush();
  currentAudio = new Audio(ToddlerLang.voiceUrl(clip));
  currentAudio.play().catch(() => {});
}

function onTap(el, handler) {
  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    handler(event);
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

function startHero() {
  worn = [];
  partySticker = false;
  homeBtn.classList.remove("hidden");
  renderGear();
}

function renderGear() {
  const next = GEAR.find((item) => !worn.includes(item.id));
  stage.innerHTML = `
    <div class="gear-scene">
      <div class="prompt">${L("ពាក់ឈុតវីរបុរស!", "Put on the hero clothes!")}</div>
      <div class="gear-main">
        <div class="hero-stage" id="heroBody">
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
    onTap(btn, (event) => {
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
      teach(item.word, "word-" + item.word);
      if (worn.length >= GEAR.length) setTimeout(renderFly, 1200);
      else setTimeout(renderGear, 900);
    });
  });
}

function renderFly() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចវីរបុរសដើម្បីហោះ!", "Tap the hero to fly!")}</div>
      <button class="hero-stage" id="flyBtn" type="button">
        <span class="hero-art">${pic("pick-hero")}</span>
      </button>
    </div>
  `;
  speak("hero-fly");
  onTap(document.getElementById("flyBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("fly", "word-fly");
    setTimeout(renderPuppy, 1400);
  });
}

function renderPuppy() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចឆ្កែដើម្បីជួយ!", "Tap the dog to help!")}</div>
      <button class="hero-stage" id="puppyBtn" type="button">
        <span class="hero-art">${pic("puppy")}</span>
      </button>
    </div>
  `;
  speak("hero-puppy");
  onTap(document.getElementById("puppyBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("dog", "word-dog");
    setTimeout(renderKitten, 1400);
  });
}

function renderKitten() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចឆ្មាដើម្បីជួយ!", "Tap the cat to help!")}</div>
      <button class="hero-stage" id="kittenBtn" type="button">
        <span class="hero-art">${pic("kitten")}</span>
      </button>
    </div>
  `;
  speak("hero-kitten");
  onTap(document.getElementById("kittenBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("cat", "word-cat");
    setTimeout(renderWave, 1400);
  });
}

function renderWave() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចវីរបុរសដើម្បីគ្រវីដៃ!", "Tap the hero to wave!")}</div>
      <button class="hero-stage" id="waveBtn" type="button">
        <span class="hero-art">${pic("hero-bunny")}</span>
      </button>
    </div>
  `;
  speak("hero-wave");
  onTap(document.getElementById("waveBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("happy", "word-happy");
    setTimeout(renderParty, 1400);
  });
}

function renderParty() {
  stage.innerHTML = `
    <div class="party">
      ${pic("hero-bunny")}
      <div class="prompt">${L("អ្នកជាវីរបុរសល្អ!", "You are a kind hero!")}</div>
      <button class="next-btn" id="againBtn" type="button">${L("លេងទៀត!", "Play again!")}</button>
    </div>
  `;
  playHappy();
  speak("hero-hooray");
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("hero", { pack: "voice" });
  }
  onTap(document.getElementById("againBtn"), () => startHero());
}

function paintChrome() {
  document.getElementById("startTitle").textContent = L("វីរបុរសតូច", "Little Superhero");
  document.getElementById("startLabel").textContent = L("ចុចដើម្បីធ្វើជាវីរបុរស", "Tap to be a superhero");
  document.getElementById("gameTitle").textContent = L("វីរបុរសតូច", "Little Superhero");
  homeBtn.textContent = L("វីរបុរស", "Hero");
  document.querySelector(".games-link").textContent = "Games";
  settingsBtn.textContent = ToddlerLang.settingsLabel();
}

paintChrome();

onTap(startBtn, () => {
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
