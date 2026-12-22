// Little Nursery: pack a bag, go to nursery, play, have a snack, and say goodbye.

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
let packed = [];
let played = [];
let partySticker = false;

const PACK = [
  { id: "bag", art: "pack", word: "bag", clip: "nursery-bag" },
  { id: "food", art: "apple", word: "food", clip: "nursery-food" },
  { id: "water", art: "water", word: "water", clip: "nursery-water" },
];

const PLAY = [
  { id: "ball", art: "ball", word: "ball", clip: "nursery-ball" },
  { id: "book", art: "book", word: "book", clip: "nursery-book" },
  { id: "blocks", art: "blocks", word: "blocks", clip: "nursery-blocks" },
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

function startNursery() {
  packed = [];
  played = [];
  partySticker = false;
  homeBtn.classList.remove("hidden");
  renderHello();
}

function renderHello() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចគ្រូ ហើយនិយាយសួស្តី!", "Tap the teacher and say hello!")}</div>
      <button class="hero-stage" id="teacherBtn" type="button">
        <span class="hero-art">${pic("teacher")}</span>
      </button>
    </div>
  `;
  speak("nursery-hello");
  onTap(document.getElementById("teacherBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("teacher", "word-teacher");
    setTimeout(renderPack, 1400);
  });
}

function renderPack() {
  const next = PACK.find((item) => !packed.includes(item.id));
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ដាក់របស់ក្នុងកាបូប!", "Put things in the bag!")}</div>
      <div class="egg-row">
        ${PACK.map((item) => `
          <button class="egg-btn${item.id === next.id ? " next" : ""}${packed.includes(item.id) ? " hatched" : ""}" data-id="${item.id}" type="button">
            ${pic(item.art)}
          </button>
        `).join("")}
      </div>
    </div>
  `;
  speak(next.clip);
  stage.querySelectorAll("[data-id]").forEach((btn) => {
    onTap(btn, (event) => {
      const item = PACK.find((entry) => entry.id === btn.dataset.id);
      sparkle(event.clientX, event.clientY);
      if (item.id !== next.id) {
        playBoing();
        btn.classList.add("wiggle");
        speak(next.clip);
        return;
      }
      packed.push(item.id);
      playHappy();
      teach(item.word, "word-" + item.word);
      if (packed.length >= PACK.length) setTimeout(renderGo, 1200);
      else setTimeout(renderPack, 900);
    });
  });
}

function renderGo() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចទ្វារដើម្បីទៅសាលា!", "Tap the door to go to nursery!")}</div>
      <button class="hero-stage" id="doorBtn" type="button">
        <span class="hero-art">${pic("pick-nursery")}</span>
      </button>
    </div>
  `;
  speak("nursery-go");
  onTap(document.getElementById("doorBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("school", "word-school");
    setTimeout(renderCoat, 1400);
  });
}

function renderCoat() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចអាវដើម្បីព្យួរ!", "Tap the coat to hang it up!")}</div>
      <button class="hero-stage" id="coatBtn" type="button">
        <span class="hero-art">${pic("coat")}</span>
      </button>
    </div>
  `;
  speak("nursery-coat");
  onTap(document.getElementById("coatBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("coat", "word-coat");
    setTimeout(renderPlay, 1400);
  });
}

function renderPlay() {
  const next = PLAY.find((item) => !played.includes(item.id));
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចដើម្បីលេង!", "Tap to play!")}</div>
      <div class="egg-row">
        ${PLAY.map((item) => `
          <button class="egg-btn${item.id === next.id ? " next" : ""}${played.includes(item.id) ? " hatched" : ""}" data-id="${item.id}" type="button">
            ${pic(item.art)}
          </button>
        `).join("")}
      </div>
    </div>
  `;
  speak(next.clip);
  stage.querySelectorAll("[data-id]").forEach((btn) => {
    onTap(btn, (event) => {
      const item = PLAY.find((entry) => entry.id === btn.dataset.id);
      sparkle(event.clientX, event.clientY);
      if (item.id !== next.id) {
        playBoing();
        btn.classList.add("wiggle");
        speak(next.clip);
        return;
      }
      played.push(item.id);
      playHappy();
      teach(item.word, "word-" + item.word);
      if (played.length >= PLAY.length) setTimeout(renderSnack, 1200);
      else setTimeout(renderPlay, 900);
    });
  });
}

function renderSnack() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចផ្លែប៉ោមដើម្បីញ៉ាំ!", "Tap the apple to eat!")}</div>
      <button class="hero-stage" id="snackBtn" type="button">
        <span class="hero-art">${pic("apple")}</span>
      </button>
    </div>
  `;
  speak("nursery-snack");
  onTap(document.getElementById("snackBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("eat", "word-eat");
    setTimeout(renderBye, 1400);
  });
}

function renderBye() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ចុចគ្រូ ហើយនិយាយលាហើយ!", "Tap the teacher and say bye!")}</div>
      <button class="hero-stage" id="byeBtn" type="button">
        <span class="hero-art">${pic("teacher")}</span>
      </button>
    </div>
  `;
  speak("nursery-bye");
  onTap(document.getElementById("byeBtn"), (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("bye", "intro-bye");
    setTimeout(renderParty, 1400);
  });
}

function renderParty() {
  stage.innerHTML = `
    <div class="party">
      ${pic("nursery-room")}
      <div class="prompt">${L("ថ្ងៃសាលាល្អណាស់!", "A lovely nursery day!")}</div>
      <button class="next-btn" id="againBtn" type="button">${L("លេងទៀត!", "Play again!")}</button>
    </div>
  `;
  playHappy();
  speak("nursery-hooray");
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("nursery", { pack: "voice" });
  }
  onTap(document.getElementById("againBtn"), () => startNursery());
}

function paintChrome() {
  document.getElementById("startTitle").textContent = L("សាលាតូច", "Little Nursery");
  document.getElementById("startLabel").textContent = L("ចុចដើម្បីទៅសាលា", "Tap to go to nursery");
  document.getElementById("gameTitle").textContent = L("សាលាតូច", "Little Nursery");
  homeBtn.textContent = L("សាលា", "Nursery");
  document.querySelector(".games-link").textContent = "Games";
  settingsBtn.textContent = ToddlerLang.settingsLabel();
}

paintChrome();

onTap(startBtn, () => {
  playHappy();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "nursery", play: speak, done: startNursery });
});

onTap(homeBtn, () => {
  playBoing();
  startNursery();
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
