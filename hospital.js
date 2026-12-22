// Little Hospital: a touch-first hospital visit for a 3-year-old.
// Drive to the hospital, see the doctor, then help animal friends feel better.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const settingsBtn = document.getElementById("settingsBtn");
const L = ToddlerLang.t;
function nm(item) { return L(item.name, item.nameEn); }
function needOf(item) { return L(item.need, item.needEn); }
function helloOf(item) { return L(item.hello, item.helloEn); }

const TOOLS = {
  soap: { id: "soap", name: "សាប៊ូ", nameEn: "Soap", sayClip: "say-soap", tapClip: "tap-soap", nextClip: "next-soap", draw: drawSoap },
  bandage: { id: "bandage", name: "បង់រុំ", nameEn: "Bandage", sayClip: "say-bandage", tapClip: "tap-bandage", nextClip: "next-bandage", draw: drawBandage },
  sticker: { id: "sticker", name: "ស្ទីគ័រ", nameEn: "Sticker", sayClip: "say-sticker", tapClip: "tap-sticker", nextClip: "next-sticker", draw: drawStar },
  listen: { id: "listen", name: "ស្តាប់", nameEn: "Listen", sayClip: "say-listen", tapClip: "tap-listen", nextClip: "next-listen", draw: drawStethoscope },
  medicine: { id: "medicine", name: "ថ្នាំ", nameEn: "Medicine", sayClip: "say-medicine", tapClip: "tap-medicine", nextClip: "next-medicine", draw: drawMedicine },
  thermo: { id: "thermo", name: "ទែម៉ូម៉ែត្រ", nameEn: "Thermometer", sayClip: "say-thermo", tapClip: "tap-thermo", nextClip: "next-thermo", draw: drawThermo },
  cloth: { id: "cloth", name: "ក្រណាត់ត្រជាក់", nameEn: "Cool cloth", sayClip: "say-cloth", tapClip: "tap-cloth", nextClip: "next-cloth", draw: drawCloth },
  ice: { id: "ice", name: "ទឹកកក", nameEn: "Ice", sayClip: "say-ice", tapClip: "tap-ice", nextClip: "next-ice", draw: drawIce },
  light: { id: "light", name: "ភ្លើង", nameEn: "Light", sayClip: "say-light", tapClip: "tap-light", nextClip: "next-light", draw: drawLight },
  drops: { id: "drops", name: "ថ្នាំត្រចៀក", nameEn: "Ear drops", sayClip: "say-drops", tapClip: "tap-drops", nextClip: "next-drops", draw: drawDrops },
  hug: { id: "hug", name: "ឱប", nameEn: "Hug", sayClip: "say-hug", tapClip: "tap-hug", nextClip: "next-hug", draw: drawHug },
  tea: { id: "tea", name: "តែក្តៅ", nameEn: "Tea", sayClip: "say-tea", tapClip: "tap-tea", nextClip: "next-tea", draw: drawTea },
};

const AILMENTS = {
  knee: { id: "knee", need: "ជង្គង់ឈឺ", needEn: "Sore knee", hello: "ជង្គង់ខ្ញុំឈឺ!", helloEn: "My knee hurts!", steps: ["soap", "bandage", "sticker"] },
  tummy: { id: "tummy", need: "ពោះឈឺ", needEn: "Tummy ache", hello: "ពោះខ្ញុំឈឺ!", helloEn: "My tummy hurts!", steps: ["listen", "tea", "hug"] },
  cough: { id: "cough", need: "ក្អក", needEn: "Cough", hello: "ខ្ញុំក្អក!", helloEn: "I have a cough!", steps: ["listen", "medicine", "sticker"] },
  fever: { id: "fever", need: "គ្រុន", needEn: "Fever", hello: "ខ្ញុំក្តៅខ្លួន!", helloEn: "I feel hot!", steps: ["thermo", "cloth", "hug"] },
  ear: { id: "ear", need: "ត្រចៀកឈឺ", needEn: "Sore ear", hello: "ត្រចៀកខ្ញុំឈឺ!", helloEn: "My ear hurts!", steps: ["light", "drops", "sticker"] },
  bump: { id: "bump", need: "ដុំពក", needEn: "Bump", hello: "ខ្ញុំមានដុំពក!", helloEn: "I have a bump!", steps: ["ice", "bandage", "sticker"] },
  arm: { id: "arm", need: "ដៃឈឺ", needEn: "Sore arm", hello: "ដៃខ្ញុំឈឺ!", helloEn: "My arm hurts!", steps: ["soap", "bandage", "sticker"] },
};

const FRIENDS = [
  { id: "bear", name: "ខ្លាឃ្មុំ", nameEn: "Bear", draw: drawBear },
  { id: "bunny", name: "ទន្សាយ", nameEn: "Bunny", draw: drawBunny },
  { id: "puppy", name: "កូនឆ្កែ", nameEn: "Puppy", draw: drawPuppy },
  { id: "kitten", name: "កូនឆ្មា", nameEn: "Kitten", draw: drawKitten },
  { id: "duck", name: "ទា", nameEn: "Duck", draw: drawDuck },
  { id: "frog", name: "កង្កែប", nameEn: "Frog", draw: drawFrog },
];

const CARE_SPOT = {
  knee: { x: 68, y: 88 },
  tummy: { x: 50, y: 64 },
  cough: { x: 62, y: 42 },
  fever: { x: 50, y: 18 },
  ear: { x: 28, y: 28 },
  bump: { x: 68, y: 16 },
  arm: { x: 84, y: 74 },
};

const TOOL_SPOT = {
  listen: { x: 50, y: 58 },
  hug: { x: 50, y: 56 },
  tea: { x: 50, y: 66 },
  medicine: { x: 62, y: 40 },
  thermo: { x: 64, y: 38 },
  cloth: { x: 50, y: 16 },
  light: { x: 28, y: 28 },
  drops: { x: 30, y: 30 },
};

const STICKER_COLORS = ["#ffd54a", "#ff8ab5", "#7ad0ff", "#8be07a", "#ffb15a", "#c9a0ff"];
const DRIVE_GOALS = [6, 7, 8];

let soundOn = true;
let audioCtx = null;
let currentAudio = null;
let speakToken = 0;
let screen = "drive";
let waiting = [];
let current = null;
let stepIndex = 0;
let stickers = [];
let helpedToday = 0;
let partySticker = false;
let busy = false;
let partyTimer = 0;
let sceneVideo = null;
let driveProgress = 0;
let driveStars = 0;
let lightState = "green";
let lobbyStep = 0;
let checkupStep = 0;
let arrived = false;
let washStep = 0;
let coatStep = 0;
let bandageVideoShown = false;
let musicTimer = 0;
let driveGoal = 8;
let redStops = [3, 6];
let lastWaiting = [];

try {
  stickers = JSON.parse(localStorage.getItem("hospitalStickers") || "[]");
  if (!Array.isArray(stickers)) stickers = [];
} catch (err) {
  stickers = [];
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
  gain.gain.value = volume || 0.12;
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
}

function playBoing() {
  beep(220, 0.16, "square", 0.06);
  setTimeout(() => beep(330, 0.16, "square", 0.05), 70);
}

function playHeartbeat() {
  beep(90, 0.12, "sine", 0.16);
  setTimeout(() => beep(70, 0.16, "sine", 0.14), 180);
  setTimeout(() => beep(90, 0.12, "sine", 0.16), 420);
  setTimeout(() => beep(70, 0.16, "sine", 0.14), 600);
}

function playHonk() {
  beep(420, 0.12, "square", 0.08);
  setTimeout(() => beep(420, 0.16, "square", 0.08), 140);
}

function playEngine() {
  beep(110, 0.18, "sawtooth", 0.04);
}

function playToolSound(id) {
  if (id === "listen") playHeartbeat();
  else if (id === "thermo") {
    beep(880, 0.08, "square", 0.08);
    setTimeout(() => beep(880, 0.08, "square", 0.08), 140);
  } else if (id === "soap") {
    beep(420, 0.1, "triangle", 0.08);
    setTimeout(() => beep(520, 0.12, "triangle", 0.07), 90);
  } else if (id === "ice") beep(980, 0.18, "sine", 0.07);
  else playBoing();
}

function speak(clip) {
  speakSeq([clip]);
}

function speakSeq(clips) {
  if (!soundOn) return;
  hush();
  const token = speakToken;
  const playNext = (index) => {
    if (!soundOn || token !== speakToken || index >= clips.length) return;
    currentAudio = new Audio(ToddlerLang.voiceUrl(clips[index]));
    currentAudio.onended = () => playNext(index + 1);
    currentAudio.play().catch(() => playNext(index + 1));
  };
  playNext(0);
}

function saysClip(friend, ailment) {
  return friend.id + "-says-" + ailment.id;
}

function betterClip(friend) {
  return friend.id + "-better";
}

function hush() {
  speakToken += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function onTap(el, handler) {
  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    handler(event);
  });
}

function sparkle(x, y, color) {
  for (let i = 0; i < 12; i += 1) {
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

function shuffle(list) {
  return list
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map((entry) => entry.item);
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
    yesText: L("ល្អ!", "Yes!"),
    speak: () => speak(clip),
    speakTap: (clip) => speak(clip),
    playHappy,
    cheer,
    next,
  });
}

function setScreen(next) {
  screen = next;
  homeBtn.classList.toggle("hidden", next === "drive" || next === "video");
  hush();
  stopSceneVideo();
  if (partyTimer) {
    clearTimeout(partyTimer);
    partyTimer = 0;
  }
  busy = false;
  if (next === "video") stage.innerHTML = "";
  if (next === "drive") renderDrive();
  if (next === "lobby") renderLobby();
  if (next === "checkup") renderCheckup();
  if (next === "wash") renderWash();
  if (next === "coat") renderCoat();
  if (next === "waiting") renderWaiting();
  if (next === "exam") renderExam();
  if (next === "party") renderParty();
}

function startVisit() {
  partySticker = false;
  arrived = false;
  driveProgress = 0;
  driveStars = 0;
  lightState = "green";
  lobbyStep = 0;
  checkupStep = 0;
  washStep = 0;
  coatStep = 0;
  bandageVideoShown = false;
  driveGoal = DRIVE_GOALS[Math.floor(Math.random() * DRIVE_GOALS.length)];
  redStops = shuffle([2, 3, 4, 5, 6].filter((stop) => stop < driveGoal)).slice(0, 2);
  setScreen("video");
  playSceneVideo("video/drive-to-hospital.mp4", L("តោះទៅមន្ទីរពេទ្យ!", "Let's go to the hospital!"), "drive-start", () => setScreen("drive"));
}

function renderDrive() {
  stage.innerHTML = `
    <div class="drive" id="drive">
      <div class="prompt drive-prompt" id="drivePrompt">${L("ចុច ទៅ ដើម្បីបើកឡាន!", "Tap Go to drive!")}</div>
      <div class="star-bag" id="starBag">${L("ផ្កាយ", "Stars")} ${driveStars}</div>
      <div class="drive-cloud one"></div>
      <div class="drive-cloud two"></div>
      <div class="drive-tree left"></div>
      <div class="drive-tree right"></div>
      <div class="drive-sky-hospital" id="hospitalFar">${drawHospital()}</div>
      <div class="drive-road-line"></div>
      <button class="light-btn green" id="lightBtn" type="button">
        <span class="light-dot red"></span>
        <span class="light-dot green"></span>
      </button>
      <button class="drive-car" id="driveCar" type="button">${drawAmbulance()}</button>
      <div class="drive-controls">
        <button class="honk-btn" id="honkBtn" type="button">${L("ប៊ីប", "Beep")}</button>
        <button class="go-btn" id="goBtn" type="button">${L("ទៅ", "Go")}</button>
      </div>
    </div>
  `;
  paintDrive();
  onTap(document.getElementById("goBtn"), (event) => tapGo(event));
  onTap(document.getElementById("honkBtn"), (event) => {
    playHonk();
    sparkle(event.clientX, event.clientY, "#ffd54a");
    const car = document.getElementById("driveCar");
    car.classList.remove("honk", "siren");
    void car.offsetWidth;
    car.classList.add("honk", "siren");
    speak("beep");
  });
  onTap(document.getElementById("driveCar"), () => {
    playHonk();
    speak("beep");
  });
  onTap(document.getElementById("lightBtn"), () => tapLight());
  speak("tap-go-hospital");
}

function paintDrive() {
  const hospital = document.getElementById("hospitalFar");
  const prompt = document.getElementById("drivePrompt");
  const go = document.getElementById("goBtn");
  const light = document.getElementById("lightBtn");
  if (!hospital) return;
  const size = 120 + driveProgress * 16;
  hospital.style.width = size + "px";
  hospital.style.transform = "scale(" + (1 + driveProgress * 0.08) + ")";
  const car = document.getElementById("driveCar");
  if (car) car.style.left = 28 + driveProgress * 6 + "%";
  light.classList.toggle("red", lightState === "red");
  light.classList.toggle("green", lightState === "green");
  go.classList.toggle("wait", lightState === "red");
  go.textContent = lightState === "red" ? L("រង់ចាំ", "Wait") : L("ទៅ", "Go");
  prompt.textContent = lightState === "red" ? L("ភ្លើងក្រហម! ចុចភ្លើង។", "Red light! Tap the light.") : L("ចុច ទៅ ដើម្បីបើកឡាន!", "Tap Go to drive!");
}

function tapLight() {
  if (lightState !== "red") {
    speak("light-green-go");
    return;
  }
  lightState = "green";
  playHappy();
  speak("green-go");
  paintDrive();
}

function tapGo(event) {
  unlockAudio();
  sparkle(event.clientX, event.clientY, "#8be07a");
  if (lightState === "red") {
    playBoing();
    wiggle(document.getElementById("lightBtn"));
    speak("red-tap-light");
    return;
  }
  playEngine();
  driveProgress += 1;
  const drive = document.getElementById("drive");
  const car = document.getElementById("driveCar");
  car.style.left = 28 + driveProgress * 6 + "%";
  drive.classList.add("rolling");
  car.classList.remove("roll", "siren");
  void car.offsetWidth;
  car.classList.add("roll", "siren");
  setTimeout(() => drive.classList.remove("rolling"), 500);
  if (redStops.includes(driveProgress) && driveProgress < driveGoal) {
    lightState = "red";
    speak("red-tap-light");
  } else {
    speak("go");
  }
  if (driveProgress === 2 || driveProgress === 5 || driveProgress === 7) spawnDriveStar();
  paintDrive();
  if (driveProgress >= driveGoal) {
    playHappy();
    speak("at-hospital");
    setTimeout(() => {
      setScreen("video");
      playSceneVideo("video/arrive-hospital.mp4", L("យើងដល់មន្ទីរពេទ្យហើយ!", "We are at the hospital!"), "arrived", () => {
        arrived = true;
        lobbyStep = 0;
        setScreen("lobby");
      });
    }, 700);
  }
}

function spawnDriveStar() {
  const drive = document.getElementById("drive");
  const star = document.createElement("button");
  star.className = "star-pick";
  star.type = "button";
  star.style.left = 18 + Math.random() * 50 + "%";
  star.style.top = 28 + Math.random() * 24 + "%";
  star.innerHTML = drawStar("#ffd54a");
  onTap(star, (event) => {
    driveStars += 1;
    playHappy();
    sparkle(event.clientX, event.clientY, "#ffd54a");
    speak("star");
    const bag = document.getElementById("starBag");
    if (bag) {
      flyStarToBag(star, bag, () => {
        star.remove();
        bag.textContent = L("ផ្កាយ", "Stars") + " " + driveStars;
        bag.classList.remove("bounce");
        void bag.offsetWidth;
        bag.classList.add("bounce");
      });
    } else {
      star.remove();
    }
  });
  drive.appendChild(star);
}

function renderLobby() {
  const prompt = lobbyStep === 0
    ? L("ចុចទ្វារ!", "Tap the doors!")
    : lobbyStep === 1
      ? L("ចុចកណ្ដឹង!", "Tap the bell!")
      : L("ចូលមកជួបគ្រូពេទ្យ!", "Come and see the doctor!");
  const promptClip = lobbyStep === 0 ? "tap-doors" : lobbyStep === 1 ? "tap-bell" : "see-doctor";
  stage.innerHTML = `
    <div class="lobby">
      <div class="lobby-window"></div>
      <div class="lobby-plant"></div>
      <div class="prompt lobby-prompt">${prompt}</div>
      <button class="lobby-btn lobby-doors${lobbyStep > 0 ? " open" : ""}" id="doorsBtn" type="button">
        ${drawDoors(lobbyStep > 0)}
        <span class="lobby-label">${lobbyStep > 0 ? L("បើកហើយ!", "Open!") : L("ទ្វារ", "Doors")}</span>
      </button>
      <button class="lobby-btn lobby-bell" id="bellBtn" type="button">
        ${drawBell()}
        <span class="lobby-label">${L("កណ្ដឹង", "Bell")}</span>
      </button>
      <button class="lobby-btn lobby-desk" id="deskBtn" type="button">
        ${drawDesk()}
        <span class="lobby-label">${L("តុទទួលភ្ញៀវ", "Hello desk")}</span>
      </button>
    </div>
  `;
  onTap(document.getElementById("doorsBtn"), (event) => tapDoors(event));
  onTap(document.getElementById("bellBtn"), (event) => tapBell(event));
  onTap(document.getElementById("deskBtn"), (event) => {
    sparkle(event.clientX, event.clientY, "#fff");
    playBoing();
    speak("welcome");
  });
  speak(promptClip);
}

function tapDoors(event) {
  sparkle(event.clientX, event.clientY, "#fff");
  const doors = document.getElementById("doorsBtn");
  doors.classList.remove("open");
  void doors.offsetWidth;
  doors.classList.add("open");
  if (lobbyStep > 0) {
    playHappy();
    speak("doors-open");
    return;
  }
  lobbyStep = 1;
  playHappy();
  speak("doors-slide");
  renderLobby();
}

function tapBell(event) {
  sparkle(event.clientX, event.clientY, "#ffd54a");
  if (lobbyStep < 1) {
    playBoing();
    wiggle(document.getElementById("doorsBtn"));
    speak("first-doors");
    return;
  }
  const bell = document.getElementById("bellBtn");
  bell.classList.remove("ring");
  void bell.offsetWidth;
  bell.classList.add("ring");
  beep(880, 0.12, "sine", 0.1);
  setTimeout(() => beep(1174, 0.16, "sine", 0.1), 120);
  lobbyStep = 2;
  speak("ding-doctor");
  setTimeout(() => {
    setScreen("video");
    playSceneVideo("video/meet-doctor.mp4", L("នេះគ្រូពេទ្យ!", "Here is the doctor!"), "here-doctor", () => {
      checkupStep = 0;
      setScreen("checkup");
    });
  }, 600);
}

function renderCheckup() {
  const lines = [
    L("សួស្តី! ខ្ញុំជាគ្រូពេទ្យ។ ចុចខ្ញុំ!", "Hello! I am the doctor. Tap me!"),
    L("ឲ្យខ្ញុំស្តាប់បេះដូង។ ចុច ស្តាប់!", "Let me listen to your heart. Tap Listen!"),
    L("តឹក តឹក! អ្នកខ្លាំង។ នេះស្ទីគ័រ!", "Lub dub! You are strong. Here is a sticker!"),
  ];
  const lineClips = ["doctor-hello", "doctor-listen", "doctor-strong"];
  stage.innerHTML = `
    <div class="checkup">
      <button class="prompt hear-btn" id="hearDoc" type="button">${lines[checkupStep]}</button>
      <button class="doctor-hero" id="doctorBtn" type="button">
        ${drawDoctor()}
        <span class="lobby-label">${L("គ្រូពេទ្យ", "Doctor")}</span>
      </button>
      ${checkupStep === 1 ? `<button class="tool-btn next" id="listenBtn" type="button">${drawStethoscope()}<span class="tool-name">${L("ស្តាប់", "Listen")}</span></button>` : ""}
      ${checkupStep === 2 ? `<button class="sticker-btn" id="docSticker" type="button">${drawStar("#fff")}${L("អ្នកបានស្ទីគ័រ!", "You got a sticker!")}</button>` : ""}
    </div>
  `;
  onTap(document.getElementById("hearDoc"), () => speak(lineClips[checkupStep]));
  onTap(document.getElementById("doctorBtn"), (event) => tapDoctor(event));
  if (checkupStep === 1) {
    onTap(document.getElementById("listenBtn"), (event) => {
      sparkle(event.clientX, event.clientY, "#ff8ab5");
      playHeartbeat();
      speak("heart-strong");
      checkupStep = 2;
      stickers.push("#ff8ab5");
      saveStickers();
      setTimeout(renderCheckup, 900);
    });
  }
  if (checkupStep === 2) {
    onTap(document.getElementById("docSticker"), () => {
      speak("help-friends");
      setScreen("video");
      playSceneVideo("video/wash-hands.mp4", L("លាងដៃឲ្យស្អាត!", "Wash your hands!"), "wash-hands", () => {
        washStep = 0;
        setScreen("wash");
      });
    });
  }
  speak(lineClips[checkupStep]);
}

function tapDoctor(event) {
  sparkle(event.clientX, event.clientY, "#fff");
  bounce(document.getElementById("doctorBtn"));
  if (checkupStep === 0) {
    playHappy();
    speak("glad-you-came");
    checkupStep = 1;
    setTimeout(renderCheckup, 700);
    return;
  }
  speak(checkupStep === 1 ? "tap-listen-now" : "brave-helper");
}

function saveStickers() {
  localStorage.setItem("hospitalStickers", JSON.stringify(stickers.slice(-40)));
}

function startMusic() {
  if (!soundOn || musicTimer) return;
  const notes = [523, 587, 659, 784, 659, 587, 523, 440];
  let index = 0;
  musicTimer = setInterval(() => {
    if (!soundOn) return;
    beep(notes[index % notes.length], 0.16, "sine", 0.018);
    index += 1;
  }, 480);
}

function stopMusic() {
  if (!musicTimer) return;
  clearInterval(musicTimer);
  musicTimer = 0;
}

function renderWash() {
  const prompts = [L("ចុចសាប៊ូ!", "Tap the soap!"), L("ចុចទឹក!", "Tap the water!"), L("ចុចកន្សែង!", "Tap the towel!")];
  const clips = ["tap-soap-hands", "tap-water", "tap-towel"];
  stage.innerHTML = `
    <div class="wash">
      <button class="prompt hear-btn" id="hearWash" type="button">${prompts[washStep]}</button>
      <div class="wash-sink" id="washSink">${drawSink(washStep)}</div>
      <div class="wash-tools">
        <button class="tool-btn${washStep === 0 ? " next" : ""}" id="soapHands" type="button">${drawSoap()}<span class="tool-name">${L("សាប៊ូ", "Soap")}</span></button>
        <button class="tool-btn${washStep === 1 ? " next" : ""}" id="waterHands" type="button">${drawDrops()}<span class="tool-name">${L("ទឹក", "Water")}</span></button>
        <button class="tool-btn${washStep === 2 ? " next" : ""}" id="towelHands" type="button">${drawCloth()}<span class="tool-name">${L("កន្សែង", "Towel")}</span></button>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearWash"), () => speak(clips[washStep]));
  onTap(document.getElementById("soapHands"), (event) => tapWash(0, event));
  onTap(document.getElementById("waterHands"), (event) => tapWash(1, event));
  onTap(document.getElementById("towelHands"), (event) => tapWash(2, event));
  speak(clips[washStep]);
}

function tapWash(step, event) {
  sparkle(event.clientX, event.clientY, "#d9f4ff");
  if (step !== washStep) {
    playBoing();
    wiggle(document.getElementById(washStep === 0 ? "soapHands" : washStep === 1 ? "waterHands" : "towelHands"));
    speak(washStep === 0 ? "tap-soap-hands" : washStep === 1 ? "tap-water" : "tap-towel");
    return;
  }
  playHappy();
  const sink = document.getElementById("washSink");
  sink.classList.remove("wash-pop");
  void sink.offsetWidth;
  sink.classList.add("wash-pop", "step-" + step);
  washStep += 1;
  if (washStep < 3) {
    setTimeout(renderWash, 420);
    return;
  }
  speak("hands-clean");
  setScreen("video");
  playSceneVideo("video/doctor-coat.mp4", L("ពាក់អាវគ្រូពេទ្យ!", "Put on the doctor coat!"), "coat-on", () => {
    coatStep = 0;
    setScreen("coat");
  });
}

function renderCoat() {
  const prompt = coatStep === 0 ? L("ចុចអាវ!", "Tap the coat!") : L("ចុចស្តាប់!", "Tap Listen!");
  const clip = coatStep === 0 ? "tap-coat" : "tap-scope";
  stage.innerHTML = `
    <div class="coat">
      <button class="prompt hear-btn" id="hearCoat" type="button">${prompt}</button>
      <button class="doctor-hero" id="coatDoctor" type="button">
        ${drawDoctor()}
        <span class="lobby-label">${L("គ្រូពេទ្យ", "Doctor")}</span>
      </button>
      <div class="wash-tools">
        <button class="tool-btn${coatStep === 0 ? " next" : ""}" id="coatBtn" type="button">${drawCoat()}<span class="tool-name">${L("អាវ", "Coat")}</span></button>
        <button class="tool-btn${coatStep === 1 ? " next" : ""}" id="scopeBtn" type="button">${drawStethoscope()}<span class="tool-name">${L("ស្តាប់", "Listen")}</span></button>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearCoat"), () => speak(clip));
  onTap(document.getElementById("coatBtn"), (event) => tapCoat(0, event));
  onTap(document.getElementById("scopeBtn"), (event) => tapCoat(1, event));
  onTap(document.getElementById("coatDoctor"), () => speak(clip));
  speak(clip);
}

function tapCoat(step, event) {
  sparkle(event.clientX, event.clientY, "#fff");
  if (step !== coatStep) {
    playBoing();
    wiggle(document.getElementById(coatStep === 0 ? "coatBtn" : "scopeBtn"));
    speak(coatStep === 0 ? "tap-coat" : "tap-scope");
    return;
  }
  if (busy) return;
  busy = true;
  playHappy();
  const from = document.getElementById(step === 0 ? "coatBtn" : "scopeBtn");
  const art = step === 0 ? drawCoat() : drawStethoscope();
  flyCoatPiece(from, document.getElementById("coatDoctor"), art, () => {
    coatStep += 1;
    busy = false;
    if (coatStep < 2) {
      renderCoat();
      return;
    }
    const doctor = document.getElementById("coatDoctor");
    if (doctor) doctor.innerHTML = `${drawDoctor()}<span class="lobby-label">${L("គ្រូពេទ្យ", "Doctor")}</span>`;
    setTimeout(finishCoat, 700);
  });
}

function finishCoat() {
  speak("ready-doctor");
  setScreen("video");
  playSceneVideo("video/exam-room.mp4", L("នេះបន្ទប់ពិនិត្យ!", "This is the exam room!"), "exam-hello", () => {
    fillWaitingRoom();
    setScreen("waiting");
  });
}

function fillWaitingRoom() {
  const fresh = shuffle(FRIENDS.filter((friend) => !lastWaiting.includes(friend.id)));
  const rest = shuffle(FRIENDS.filter((friend) => lastWaiting.includes(friend.id)));
  const friends = fresh.concat(rest).slice(0, 3);
  const ailments = shuffle(Object.values(AILMENTS)).slice(0, 3);
  lastWaiting = friends.map((friend) => friend.id);
  waiting = friends.map((friend, index) => ({
    friend,
    ailment: ailments[index],
    helped: false,
  }));
}

function renderWaiting() {
  if (!waiting.length || waiting.every((patient) => patient.helped)) fillWaitingRoom();
  const left = waiting.filter((patient) => !patient.helped).length;
  stage.innerHTML = `
    <div class="waiting">
      <button class="prompt hear-btn" id="hearWait" type="button">
        ${left === 3 ? L("តើអ្នកណាត្រូវការគ្រូពេទ្យ?", "Who needs the doctor?") : L(left + " នាក់នៅរង់ចាំ", left + " friends are waiting")}
      </button>
      <div class="patient-row" id="patientRow"></div>
      <div class="chart">
        <div class="chart-label">${L("ស្ទីគ័រ", "Stickers")} ${stickers.length}</div>
        <div class="chart-stickers" id="chartStickers"></div>
      </div>
    </div>
  `;
  onTap(document.getElementById("hearWait"), () => speak("who-needs"));
  const row = document.getElementById("patientRow");
  waiting.forEach((patient, index) => {
    const btn = document.createElement("button");
    btn.className = "patient-card" + (patient.helped ? " helped" : "");
    btn.type = "button";
    btn.innerHTML = `
      ${patient.friend.draw(patient.helped ? "happy" : "sick", patient.ailment.id)}
      <span class="name">${nm(patient.friend)}</span>
      <span class="need">${patient.helped ? L("ជាសះស្បើយហើយ!", "All better!") : needOf(patient.ailment)}</span>
    `;
    if (patient.helped) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.innerHTML = drawStar(STICKER_COLORS[index % STICKER_COLORS.length]);
      btn.appendChild(badge);
    }
    onTap(btn, (event) => choosePatient(patient, btn, event));
    row.appendChild(btn);
  });
  paintChart();
  speak(left === 3 ? "help-who" : "who-next");
}

function paintChart() {
  const box = document.getElementById("chartStickers");
  if (!box) return;
  box.innerHTML = stickers.slice(-10).map((color) => drawStar(color)).join("");
}

function choosePatient(patient, btn, event) {
  unlockAudio();
  sparkle(event.clientX, event.clientY, "#fff");
  if (patient.helped) {
    playHappy();
    bounce(btn);
    speak(betterClip(patient.friend));
    return;
  }
  playBoing();
  current = patient;
  current.care = [];
  stepIndex = 0;
  speak(saysClip(patient.friend, patient.ailment));
  setScreen("exam");
}

function neededTool() {
  return TOOLS[current.ailment.steps[stepIndex]];
}

function trayTools() {
  const needed = neededTool();
  const extras = shuffle(Object.values(TOOLS).filter((tool) => tool.id !== needed.id)).slice(0, 3);
  return shuffle([needed, ...extras]);
}

function renderExam() {
  const tool = neededTool();
  stage.innerHTML = `
    <div class="exam">
      <button class="prompt hear-btn" id="hearExam" type="button">
        ${nm(current.friend)}: ${helloOf(current.ailment)} ${L("ចុច", "Tap")} ${nm(tool)}!
      </button>
      <div class="exam-main">
        <button class="bed" id="bed" type="button">
          <span class="bed-window"></span>
          <span class="bed-pillow"></span>
          <span class="patient-wrap" id="patientWrap">
            <span id="patientArt">${current.friend.draw("sick", current.ailment.id, (current.care || [])[ (current.care || []).length - 1 ])}</span>
            <span class="sore-glow" id="soreGlow"></span>
            <div class="care-layer" id="careLayer"></div>
          </span>
          <span class="status" id="bedStatus">${needOf(current.ailment)}</span>
        </button>
        <div class="tool-tray" id="toolTray"></div>
      </div>
      <div class="step-row" id="stepRow"></div>
    </div>
  `;
  document.getElementById("patientArt").firstElementChild.classList.add("patient-art");
  onTap(document.getElementById("hearExam"), () => {
    speakSeq([
      saysClip(current.friend, current.ailment),
      neededTool().tapClip,
    ]);
  });
  onTap(document.getElementById("bed"), () => {
    speak(saysClip(current.friend, current.ailment));
    bounce(document.getElementById("bed"));
  });
  paintSteps();
  paintTools();
  paintCare();
  speak(tool.tapClip);
}

function paintSteps() {
  const row = document.getElementById("stepRow");
  row.innerHTML = current.ailment.steps
    .map((_, index) => `<span class="step-dot${index < stepIndex ? " done" : ""}"></span>`)
    .join("");
}

function paintTools() {
  const tray = document.getElementById("toolTray");
  tray.innerHTML = "";
  const needed = neededTool();
  trayTools().forEach((tool) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (tool.id === needed.id ? " next" : "");
    btn.type = "button";
    btn.innerHTML = `${tool.draw()}<span class="tool-name">${nm(tool)}</span>`;
    onTap(btn, (event) => useTool(tool, btn, event));
    tray.appendChild(btn);
  });
}

function useTool(tool, btn, event) {
  if (busy) return;
  unlockAudio();
  sparkle(event.clientX, event.clientY, "#ffe27a");
  const needed = neededTool();
  if (tool.id !== needed.id) {
    playBoing();
    wiggle(btn);
    speak(needed.tapClip);
    return;
  }
  busy = true;
  playToolSound(tool.id);
  speak(tool.sayClip);
  bounce(btn);
  btn.classList.add("used");
  flyToolToPatient(tool, btn, () => {
    current.care.push(tool.id);
    redrawPatient();
    paintCare();
    landBurst(tool.id);
    bounce(document.getElementById("patientWrap"));
    stepIndex += 1;
    paintSteps();
    const continueCare = () => {
      if (stepIndex >= current.ailment.steps.length) {
        finishPatient();
        return;
      }
      const next = neededTool();
      document.getElementById("hearExam").textContent =
        nm(current.friend) + L(" កំពុងធូរស្បើយ។ ចុច ", " is feeling better. Tap ") + nm(next) + "!";
      document.getElementById("bedStatus").textContent = L("កំពុងធូរស្បើយ!", "Feeling better!");
      paintTools();
      speak(next.nextClip);
      busy = false;
    };
    if (tool.id === "bandage" && !bandageVideoShown) {
      bandageVideoShown = true;
      setScreen("video");
      playSceneVideo("video/bandage-arm.mp4", L("បង់រុំលើដៃ!", "A bandage on the arm!"), "bandage-video", () => {
        setScreen("exam");
        continueCare();
      });
      return;
    }
    continueCare();
  });
}

function careSpot(toolId) {
  if (TOOL_SPOT[toolId]) return TOOL_SPOT[toolId];
  return CARE_SPOT[current.ailment.id];
}

function redrawPatient() {
  const care = current.care || [];
  const done = current.helped || care.length >= current.ailment.steps.length;
  const art = document.getElementById("patientArt");
  if (!art) return;
  art.innerHTML = current.friend.draw(done ? "happy" : "sick", done ? "" : current.ailment.id, done ? "" : care[care.length - 1]);
  art.firstElementChild.classList.add("patient-art");
  const glow = document.getElementById("soreGlow");
  if (glow) glow.classList.toggle("gone", done || care.length > 0);
}

function paintCare() {
  const layer = document.getElementById("careLayer");
  if (!layer || !current) return;
  const glow = document.getElementById("soreGlow");
  const sore = CARE_SPOT[current.ailment.id];
  if (glow) {
    glow.style.left = sore.x + "%";
    glow.style.top = sore.y + "%";
    glow.classList.toggle("gone", (current.care || []).length >= 2);
  }
  layer.innerHTML = "";
}

function landBurst(toolId) {
  const wrap = document.getElementById("patientWrap");
  if (!wrap) return;
  const spot = careSpot(toolId);
  const burstEl = document.createElement("div");
  burstEl.className = "land-burst " + toolId;
  burstEl.style.left = spot.x + "%";
  burstEl.style.top = spot.y + "%";
  wrap.appendChild(burstEl);
  setTimeout(() => burstEl.remove(), 700);
}

function flyStarToBag(fromEl, toEl, done) {
  const from = fromEl.getBoundingClientRect();
  const to = toEl.getBoundingClientRect();
  const flyer = document.createElement("div");
  flyer.className = "fly-tool";
  flyer.innerHTML = drawStar("#ffd54a");
  document.body.appendChild(flyer);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + to.height / 2;
  const started = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - started) / 520);
    const ease = 1 - Math.pow(1 - t, 3);
    flyer.style.left = startX + (endX - startX) * ease - 36 + "px";
    flyer.style.top = startY + (endY - startY) * ease - Math.sin(Math.PI * ease) * 70 - 36 + "px";
    if (t < 1) {
      requestAnimationFrame(tick);
      return;
    }
    flyer.remove();
    done();
  };
  requestAnimationFrame(tick);
}

function flyCoatPiece(fromEl, toEl, art, done) {
  const from = fromEl.getBoundingClientRect();
  const to = toEl.getBoundingClientRect();
  const flyer = document.createElement("div");
  flyer.className = "fly-tool";
  flyer.innerHTML = art;
  document.body.appendChild(flyer);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + to.height * 0.55;
  const started = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - started) / 700);
    const ease = 1 - Math.pow(1 - t, 3);
    flyer.style.left = startX + (endX - startX) * ease - 48 + "px";
    flyer.style.top = startY + (endY - startY) * ease - Math.sin(Math.PI * ease) * 90 - 48 + "px";
    flyer.style.transform = "scale(" + (1.15 - 0.25 * ease) + ")";
    if (t < 1) {
      requestAnimationFrame(tick);
      return;
    }
    flyer.remove();
    done();
  };
  requestAnimationFrame(tick);
}

function flyToolToPatient(tool, btn, done) {
  const art = document.querySelector("#patientArt .patient-art") || document.getElementById("patientWrap");
  const from = btn.getBoundingClientRect();
  const to = art.getBoundingClientRect();
  const spot = careSpot(tool.id);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width * (spot.x / 100);
  const endY = to.top + to.height * (spot.y / 100);
  const flyer = document.createElement("div");
  flyer.className = "fly-tool";
  flyer.innerHTML = tool.draw();
  document.body.appendChild(flyer);
  const started = performance.now();
  const duration = 780;
  const tick = (now) => {
    const t = Math.min(1, (now - started) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    const x = startX + (endX - startX) * ease;
    const y = startY + (endY - startY) * ease - Math.sin(Math.PI * ease) * 110;
    const scale = 1.2 - 0.35 * ease;
    const spin = -22 + 30 * ease;
    flyer.style.left = x - 48 + "px";
    flyer.style.top = y - 48 + "px";
    flyer.style.transform = "scale(" + scale + ") rotate(" + spin + "deg)";
    if (t < 1) {
      requestAnimationFrame(tick);
      return;
    }
    flyer.remove();
    done();
  };
  requestAnimationFrame(tick);
}

function finishPatient() {
  busy = false;
  current.helped = true;
  helpedToday += 1;
  const bed = document.getElementById("bed");
  bed.classList.add("happy");
  redrawPatient();
  paintCare();
  document.getElementById("bedStatus").textContent = L("ជាសះស្បើយហើយ!", "All better!");
  document.getElementById("hearExam").textContent = L("រើសស្ទីគ័រ!", "Pick a sticker!");
  const choices = shuffle(STICKER_COLORS).slice(0, 3);
  const tray = document.getElementById("toolTray");
  tray.innerHTML = "";
  tray.classList.add("sticker-pick");
  choices.forEach((color) => {
    const btn = document.createElement("button");
    btn.className = "sticker-btn next";
    btn.type = "button";
    btn.innerHTML = drawStar(color);
    onTap(btn, () => chooseSticker(color));
    tray.appendChild(btn);
  });
  playHappy();
  cheer(L("ល្អ!", "Yes!"));
  speak("hospital-pick");
}

function chooseSticker(color) {
  if (screen !== "exam" || busy) return;
  busy = true;
  stickers.push(color);
  saveStickers();
  playHappy();
  speak("great-doctor");
  if (waiting.every((patient) => patient.helped)) {
    setScreen("video");
    playSceneVideo("video/all-better.mp4", L("គ្រប់គ្នាជាសះស្បើយហើយ!", "Everyone is all better!"), "everyone-better", () => setScreen("party"));
  } else {
    setScreen("video");
    playSceneVideo("video/patient-better.mp4", nm(current.friend) + L(" ជាសះស្បើយហើយ!", " is all better!"), betterClip(current.friend), () => setScreen("waiting"));
  }
}

function renderParty() {
  fillWaitingRoom();
  stage.innerHTML = `
    <div class="party">
      ${drawAmbulance()}
      <div class="prompt">${L("វីរបុរសមន្ទីរពេទ្យ! បានជួយ " + helpedToday + " នាក់", "Hospital hero! You helped " + helpedToday + " friends")}</div>
      <div class="chart-stickers">${stickers.slice(-8).map((color) => drawStar(color)).join("")}</div>
      <button class="next-btn" id="nextRound" type="button">${L("អ្នកជំងឺទៀត!", "More patients!")}</button>
      <button class="next-btn" id="driveAgain" type="button">${L("បើកឡានទៀត!", "Drive again!")}</button>
      <button class="next-btn" id="goodbyeBtn" type="button">${L("លាហើយ!", "Goodbye!")}</button>
    </div>
  `;
  playHappy();
  speak("hooray");
  if (!partySticker) {
    partySticker = true;
    ToddlerStickers.award("hospital", { pack: "voice" });
  }
  onTap(document.getElementById("nextRound"), () => {
    partySticker = false;
    setScreen("waiting");
  });
  onTap(document.getElementById("driveAgain"), () => startVisit());
  onTap(document.getElementById("goodbyeBtn"), () => {
    setScreen("video");
    playSceneVideo("video/goodbye-wave.mp4", L("លាហើយ! ជួបគ្នាពេលក្រោយ!", "Goodbye! See you next time!"), "goodbye", () => {
      startGate.classList.remove("gone");
    });
  });
}

function svgWrap(inner, extraClass) {
  return `<svg class="${extraClass || ""}" viewBox="0 0 160 190" aria-hidden="true">${inner}</svg>`;
}

function iconWrap(inner) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
}

function face(mood) {
  if (mood === "happy") {
    return `
      <circle cx="68" cy="58" r="4.5" fill="#2b3a4a"/>
      <circle cx="92" cy="58" r="4.5" fill="#2b3a4a"/>
      <path d="M64 74 Q80 90 96 74" stroke="#2b3a4a" stroke-width="3.5" fill="none"/>
    `;
  }
  return `
    <circle cx="68" cy="58" r="4.5" fill="#2b3a4a"/>
    <circle cx="92" cy="58" r="4.5" fill="#2b3a4a"/>
    <path d="M66 80 Q80 70 94 80" stroke="#2b3a4a" stroke-width="3.5" fill="none"/>
  `;
}

function limbs(color) {
  return `
    <path d="M50 112 Q22 132 30 162" stroke="${color}" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M110 112 Q142 132 134 162" stroke="${color}" stroke-width="16" stroke-linecap="round" fill="none"/>
    <circle cx="30" cy="164" r="9" fill="${color}"/>
    <circle cx="134" cy="164" r="9" fill="${color}"/>
    <path d="M66 150 Q60 176 54 184" stroke="${color}" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M94 150 Q102 176 110 184" stroke="${color}" stroke-width="16" stroke-linecap="round" fill="none"/>
  `;
}

function ailmentMark(ailment, mood) {
  if (mood === "happy" || !ailment) return "";
  if (ailment === "knee") return `<rect x="98" y="164" width="20" height="12" rx="4" fill="#ffd0d6"/><circle cx="108" cy="170" r="3.5" fill="#ff5a6a"/>`;
  if (ailment === "arm") return `<circle cx="134" cy="142" r="8" fill="#ffd0d6"/><circle cx="134" cy="142" r="3.5" fill="#ff5a6a"/>`;
  if (ailment === "tummy") return `<ellipse cx="80" cy="122" rx="14" ry="10" fill="#ffd0d6"/>`;
  if (ailment === "cough") return `<path d="M104 78 Q124 70 118 90" stroke="#7ad0ff" stroke-width="4" fill="none"/>`;
  if (ailment === "fever") return `<circle cx="108" cy="34" r="9" fill="#ff8a6a"/>`;
  if (ailment === "ear") return `<circle cx="42" cy="54" r="8" fill="#ffd0d6"/>`;
  return `<circle cx="108" cy="30" r="9" fill="#c9a0ff"/>`;
}

function patientPic(name, mood, careTool) {
  const key = name === "bunny-plain" ? "bunny" : name;
  let file = name;
  if (mood === "happy") file = key + "-better";
  else if (careTool === "bandage" || careTool === "sticker" || careTool === "hug") file = key + "-" + careTool;
  else if (careTool) file = key + "-care";
  return `<span class="patient-pic${mood === "happy" ? "" : " sore"}">${pic(file)}</span>`;
}
function drawBear(mood, ailment, careTool) { return patientPic("bear", mood, careTool); }
function drawBunny(mood, ailment, careTool) { return patientPic("bunny-plain", mood, careTool); }
function drawPuppy(mood, ailment, careTool) { return patientPic("puppy", mood, careTool); }
function drawKitten(mood, ailment, careTool) { return patientPic("kitten", mood, careTool); }
function drawDuck(mood, ailment, careTool) { return patientPic("duck", mood, careTool); }
function drawFrog(mood, ailment, careTool) { return patientPic("frog", mood, careTool); }
function drawSoap() { return pic("soap"); }
function drawBandage() { return pic("bandage"); }
function drawStar() { return pic("star"); }
function drawStethoscope() { return pic("stethoscope"); }
function drawMedicine() { return pic("medicine"); }
function drawThermo() { return pic("thermo"); }
function drawCloth() { return pic("cloth"); }
function drawIce() { return pic("ice"); }
function drawLight() { return pic("light"); }
function drawDrops() { return pic("drops"); }
function drawHug() { return pic("heart"); }
function drawTea() { return pic("tea"); }
function drawAmbulance() { return pic("ambulance"); }
function drawHospital() { return pic("hospital"); }
function drawDoors() { return pic("doors"); }
function drawBell() { return pic("bell"); }
function drawDesk() { return pic("desk"); }
function drawDoctor() {
  if (coatStep >= 2) return pic("doctor");
  if (coatStep >= 1) return pic("doctor-coat");
  return pic("doctor-plain");
}
function drawCoat() { return pic("coat"); }
function drawSink() { return pic("sink"); }

onTap(startBtn, () => {
  unlockAudio();
  playHappy();
  startMusic();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "hospital", play: speak, done: startVisit });
});

onTap(homeBtn, () => {
  playBoing();
  if (arrived) setScreen("lobby");
  else startVisit();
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

function paintHospitalChrome() {
  settingsBtn.textContent = ToddlerLang.settingsLabel();
  document.querySelector(".start-title").textContent = L("មន្ទីរពេទ្យតូច", "Little Hospital");
  document.querySelector(".start-label").textContent = L("ចុចដើម្បីទៅមន្ទីរពេទ្យ", "Tap to go to the hospital");
  document.querySelector("h1").textContent = L("មន្ទីរពេទ្យតូច", "Little Hospital");
  homeBtn.textContent = L("មន្ទីរពេទ្យ", "Hospital");
  document.querySelector(".games-link").textContent = "Games";
}
paintHospitalChrome();

document.addEventListener("contextmenu", (event) => event.preventDefault());

