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
let sceneVideo = null;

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

function startNursery() {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  packed = [];
  played = [];
  partySticker = false;
  stopSceneVideo();
  homeBtn.classList.remove("hidden");
  playSceneVideo("video/nursery-hello.mp4", L("គ្រូ", "Teacher"), "nursery-hello", renderHello);
}

function renderHello() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("គ្រូ", "Teacher")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="teacherTarget">
          <span class="hero-art">${pic("teacher")}</span>
        </div>
        <button class="egg-btn next" id="helloBtn" type="button">
          ${pic("hello")}
          <span class="tool-name">${L("សួស្តី", "Hello")}</span>
        </button>
      </div>
    </div>
  `;
  speak("nursery-hello");
  onDrag(document.getElementById("helloBtn"), "#teacherTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("teacher", "word-teacher");
    waitThen(renderPack, 1400);
  });
}

function renderPack() {
  const next = PACK.find((item) => !packed.includes(item.id));
  if (!next) return;
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L(ToddlerVocab.word(next.word).km, ToddlerVocab.word(next.word).en)}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="packTarget">
          <span class="hero-art">${pic("teacher")}</span>
        </div>
        <div class="egg-row">
          ${PACK.map((item) => `
            <button class="egg-btn${item.id === next.id ? " next" : ""}${packed.includes(item.id) ? " hatched" : ""}" data-id="${item.id}" type="button">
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
    onDrag(btn, "#packTarget", (event) => {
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
      ToddlerVocab.show(item.word);
      speakSeq(["word-" + item.word, ToddlerCount.word(packed.length), item.id === "food" ? "red" : ""].filter(Boolean));
      if (packed.length >= PACK.length) waitThen(() => playSceneVideo("video/nursery-arrive.mp4", L("សាលា", "School"), "nursery-go", renderGo), 1200);
      else waitThen(renderPack, 900);
    });
  });
}

function renderGo() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ទ្វារ", "Door")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="doorTarget">
          <span class="hero-art">${pic("pick-nursery")}</span>
        </div>
        <button class="egg-btn next" id="bagBtn" type="button">
          ${pic("pack")}
          <span class="tool-name">${L("កាបូប", "Bag")}</span>
        </button>
      </div>
    </div>
  `;
  speak("nursery-go");
  onDrag(document.getElementById("bagBtn"), "#doorTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("school", "word-school");
    waitThen(renderCoat, 1400);
  });
}

function renderCoat() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("អាវ", "Coat")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="coatTarget">
          <span class="hero-art">${pic("teacher")}</span>
        </div>
        <button class="egg-btn next" id="coatBtn" type="button">
          ${pic("coat")}
          <span class="tool-name">${L("អាវ", "Coat")}</span>
        </button>
      </div>
    </div>
  `;
  speak("nursery-coat");
  onDrag(document.getElementById("coatBtn"), "#coatTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("coat", "word-coat");
    waitThen(() => playSceneVideo("video/nursery-play.mp4", L("លេង", "Play"), "nursery-ball", renderPlay), 1400);
  });
}

function renderPlay() {
  const next = PLAY.find((item) => !played.includes(item.id));
  if (!next) return;
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L(ToddlerVocab.word(next.word).km, ToddlerVocab.word(next.word).en)}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="playTarget">
          <span class="hero-art">${pic("nursery-room")}</span>
        </div>
        <div class="egg-row">
          ${PLAY.map((item) => `
            <button class="egg-btn${item.id === next.id ? " next" : ""}${played.includes(item.id) ? " hatched" : ""}" data-id="${item.id}" type="button">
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
    onDrag(btn, "#playTarget", (event) => {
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
      ToddlerVocab.show(item.word);
      speakSeq(["word-" + item.word, ToddlerCount.word(played.length)].filter(Boolean));
      if (played.length >= PLAY.length) waitThen(() => playSceneVideo("video/nursery-snack.mp4", L("ផ្លែប៉ោម", "Apple"), "nursery-snack", renderSnack), 1200);
      else waitThen(renderPlay, 900);
    });
  });
}

function renderSnack() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("ផ្លែប៉ោម", "Apple")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="snackTarget">
          <span class="hero-art">${pic("nursery-room")}</span>
        </div>
        <button class="egg-btn next" id="snackBtn" type="button">
          ${pic("apple")}
          <span class="tool-name">${L("ផ្លែប៉ោម", "Apple")}</span>
        </button>
      </div>
    </div>
  `;
  speak("nursery-snack");
  onDrag(document.getElementById("snackBtn"), "#snackTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("eat", "word-eat");
    waitThen(() => playSceneVideo("video/nursery-bye.mp4", L("លាហើយ", "Bye"), "nursery-bye", renderBye), 1400);
  });
}

function renderBye() {
  stage.innerHTML = `
    <div class="play-scene">
      <div class="prompt">${L("លាហើយ", "Bye")}</div>
      <div class="drag-board">
        <div class="hero-stage drag-target" id="byeTarget">
          <span class="hero-art">${pic("teacher")}</span>
        </div>
        <button class="egg-btn next" id="byeBtn" type="button">
          ${pic("bye")}
          <span class="tool-name">${L("លាហើយ", "Bye")}</span>
        </button>
      </div>
    </div>
  `;
  speak("nursery-bye");
  onDrag(document.getElementById("byeBtn"), "#byeTarget", (event) => {
    sparkle(event.clientX, event.clientY);
    playHappy();
    teach("bye", "intro-bye");
    waitThen(renderParty, 1400);
  });
}

function renderParty() {
  stopSceneVideo();
  stage.innerHTML = "";
  playHappy();
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("nursery", { pack: "voice", done: () => ToddlerIntro.bye(speak) });
  } else {
    ToddlerIntro.bye(speak);
  }
}

function paintChrome() {
  document.getElementById("startTitle").textContent = L("សាលា", "Nursery");
  document.getElementById("startLabel").textContent = L("លេង", "Play");
  document.getElementById("gameTitle").textContent = L("សាលា", "Nursery");
  homeBtn.textContent = L("សាលា", "Nursery");
  document.querySelector(".games-link").textContent = "Games";
  settingsBtn.textContent = ToddlerLang.settingsLabel();
}

paintChrome();

onTap(startBtn, () => {
  if (startGate.classList.contains("gone")) return;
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
