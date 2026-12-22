// Little Khmer: a touch-first game that teaches basic Khmer words to a 3-year-old.
// Each tap plays a Khmer audio clip and shows the Khmer word.

const stage = document.getElementById("stage");
const homeBtn = document.getElementById("homeBtn");
const startGate = document.getElementById("startGate");
const startBtn = document.getElementById("startBtn");
const burst = document.getElementById("burst");
const settingsBtn = document.getElementById("settingsBtn");
const L = ToddlerLang.t;
function wordOf(item) { return L(item.khmer, item.english); }
function subOf(item) { return L(item.english || item.roman, item.khmer); }

const COLORS = [
  { id: "red", khmer: "ក្រហម", roman: "kra-hom", english: "red", hex: "#ff5a5a" },
  { id: "yellow", khmer: "លឿង", roman: "leung", english: "yellow", hex: "#ffd54a" },
  { id: "blue", khmer: "ខៀវ", roman: "khiev", english: "blue", hex: "#4aa3ff" },
  { id: "green", khmer: "បៃតង", roman: "baitong", english: "green", hex: "#5ad36a" },
  { id: "purple", khmer: "ស្វាយ", roman: "svay", english: "purple", hex: "#b07cff" },
];

const FIRST_WORDS = [
  { id: "hello", khmer: "សួស្តី", roman: "suo-sdey", english: "hello", draw: drawHello },
  { id: "thanks", khmer: "អរគុណ", roman: "ar-kun", english: "thanks", draw: drawThanks },
  { id: "yes", khmer: "បាទ", roman: "baat", english: "yes", draw: drawYes },
  { id: "no", khmer: "ទេ", roman: "tei", english: "no", draw: drawNo },
  { id: "bye", khmer: "លាហើយ", roman: "lea-haey", english: "bye", draw: drawBye },
  { id: "good", khmer: "ល្អ", roman: "l'or", english: "good", draw: drawGood },
];

const FRIENDS = [
  { id: "dog", khmer: "ឆ្កែ", roman: "chhkae", english: "dog", draw: drawDog },
  { id: "cat", khmer: "ឆ្មា", roman: "chhma", english: "cat", draw: drawCat },
  { id: "cow", khmer: "គោ", roman: "ko", english: "cow", draw: drawCow },
  { id: "duck", khmer: "ទា", roman: "tea", english: "duck", draw: drawDuck },
  { id: "frog", khmer: "កង្កែប", roman: "kang-kep", english: "frog", draw: drawFrog },
  { id: "pig", khmer: "ជ្រូក", roman: "chruuk", english: "pig", draw: drawPig },
  { id: "bird", khmer: "បក្សី", roman: "baksey", english: "bird", draw: drawBird },
  { id: "fish", khmer: "ត្រី", roman: "trey", english: "fish", draw: drawFish },
];

const NUMBERS = ToddlerCount.NUMBERS.map((item) => ({
  id: item.id,
  khmer: item.km,
  roman: item.en,
  digit: item.digit,
}));

const RECIPES = [
  {
    id: "burger",
    khmer: "ប៊ឺហ្គឺ",
    roman: "burger",
    english: "burger",
    action: "stack",
    draw: drawBurger,
    resultClip: "burger",
    items: [
      { id: "bread", khmer: "នំប៉័ង", roman: "nom-pang", english: "bread", draw: drawBread },
      { id: "meat", khmer: "សាច់", roman: "sach", english: "meat", draw: drawMeat },
      { id: "salad", khmer: "សាឡាត់", roman: "sa-lat", english: "salad", draw: drawSalad },
      { id: "tomato", khmer: "ប៉េងប៉ោះ", roman: "peng-pah", english: "tomato", draw: drawTomato },
    ],
  },
  {
    id: "juice",
    khmer: "ទឹកក្រូច",
    roman: "tuk kroch",
    english: "juice",
    action: "mix",
    draw: drawJuice,
    resultClip: "juice",
    items: [
      { id: "orange", khmer: "ក្រូច", roman: "kroch", english: "orange", draw: drawOrange },
      { id: "water", khmer: "ទឹក", roman: "tuk", english: "water", draw: drawWater },
    ],
  },
  {
    id: "bananaMilk",
    khmer: "ទឹកដោះគោ",
    roman: "tuk dah ko",
    english: "milk",
    action: "mix",
    draw: drawBananaMilk,
    resultClip: "good",
    items: [
      { id: "banana", khmer: "ចេក", roman: "chek", english: "banana", draw: drawBanana },
      { id: "milk", khmer: "ទឹកដោះគោ", roman: "tuk dah ko", english: "milk", draw: drawMilk },
    ],
  },
  {
    id: "toast",
    khmer: "នំប៉័ងអាំង",
    roman: "toast",
    english: "toast",
    action: "stack",
    draw: drawToast,
    resultClip: "toast",
    items: [
      { id: "bread", khmer: "នំប៉័ង", roman: "nom-pang", english: "bread", draw: drawBread },
      { id: "cheese", khmer: "ឈីស", roman: "cheese", english: "cheese", draw: drawCheese },
      { id: "tomato", khmer: "ប៉េងប៉ោះ", roman: "peng-pah", english: "tomato", draw: drawTomato },
    ],
  },
];

const COUNT_FRUITS = [
  { id: "apple", draw: drawApple },
  { id: "banana", draw: drawBanana },
  { id: "orange", draw: drawOrange },
];

let soundOn = true;
let audioCtx = null;
let currentAudio = null;
let targetColor = COLORS[0];
let countGoal = 1;
let counted = 0;
let countTimer = 0;
let recipe = RECIPES[0];
let addedIds = [];
let mixTaps = 0;
let foodReady = false;
let screen = "home";
let barnCount = 0;
let farmTimer = 0;
let countTarget = 1;
let basketCount = 0;
let wordTarget = FIRST_WORDS[0];
let farmVideo = null;
let countFruit = COUNT_FRUITS[0];
let lastWordId = "";
let wordWins = 0;
let colorWins = 0;
let countWins = 0;
let khmerStars = 0;

try {
  khmerStars = Number(localStorage.getItem("khmerStars") || "0") || 0;
} catch (err) {
  khmerStars = 0;
}

function earnStar() {
  khmerStars += 1;
  localStorage.setItem("khmerStars", String(khmerStars));
}

function unlockAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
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
  if (window.ToddlerFun) {
    ToddlerFun.star();
    ToddlerFun.yay();
  }
}

function playBoing() {
  beep(220, 0.16, "square", 0.06);
  setTimeout(() => beep(330, 0.16, "square", 0.05), 70);
  if (window.ToddlerFun) ToddlerFun.oops();
}

function playClip(id) {
  playSeq([id]);
}

function playTap(id) {
  if (window.ToddlerSay && ToddlerSay.speakTap) ToddlerSay.speakTap(id);
  else playClip(id);
}

function playSeq(ids) {
  if (!soundOn) return;
  const clip = window.ToddlerSay ? ToddlerSay.oneClip(ids) : (ids || []).filter(Boolean)[0];
  if (!clip) return;
  if (window.ToddlerSay) {
    ToddlerSay.speakClip(clip);
    return;
  }
  currentAudio = new Audio(ToddlerLang.audioUrl(clip));
  currentAudio.play().catch(() => {});
}

function waitThen(fn, ms) {
  if (window.ToddlerFlow) return ToddlerFlow.wait(fn, ms || 0);
  if (window.ToddlerSay && ToddlerSay.later) return ToddlerSay.later(fn, ms || 0);
  return setTimeout(fn, ms || 0);
}

const FOOD_COLORS = {
  tomato: "red",
  salad: "green",
  banana: "yellow",
  cheese: "yellow",
};

function hush() {
  if (window.ToddlerSay) ToddlerSay.stop();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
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

let flyToken = 0;

function setScreen(next) {
  if (window.ToddlerFlow) ToddlerFlow.cancel();
  flyToken += 1;
  screen = next;
  homeBtn.classList.toggle("hidden", next === "home");
  if (countTimer) {
    clearTimeout(countTimer);
    countTimer = 0;
  }
  if (farmTimer) {
    clearTimeout(farmTimer);
    farmTimer = 0;
  }
  stopFarmVideo();
  if (next === "home") renderHome();
  if (next === "food") renderFood();
  if (next === "words") {
    wordWins = 0;
    renderWordsGame();
  }
  if (next === "animals") renderFarm();
  if (next === "colors") {
    colorWins = 0;
    renderColors();
  }
  if (next === "count") {
    countWins = 0;
    renderCountGame();
  }
  if (next === "cook") renderKitchen();
  if (next === "learn") renderLearn();
}

function bindGoButtons() {
  stage.querySelectorAll("[data-go]").forEach((btn) => {
    onTap(btn, (event) => {
      unlockAudio();
      playBoing();
      sparkle(event.clientX, event.clientY, "#fff");
      if (btn.dataset.recipe) {
        recipe = RECIPES.find((item) => item.id === btn.dataset.recipe);
      }
      setScreen(btn.dataset.go);
    });
  });
}

function renderHome() {
  stage.innerHTML = `
    <div class="home-wrap">
    <div class="star-shelf">${Array.from({ length: Math.min(khmerStars, 10) }, () => "<span>★</span>").join("")}</div>
    <div class="home-grid menu-grid">
      <button class="big-card" data-go="food" type="button">
        ${drawBurger()}
        <span class="khmer">${L("អាហារ", "Food")}</span>
        <span class="card-label">${L("Food", "អាហារ")}</span>
      </button>
      <button class="big-card" data-go="animals" type="button">
        ${drawCow()}
        <span class="khmer">${L("សត្វ", "Animals")}</span>
        <span class="card-label">${L("Animals", "សត្វ")}</span>
      </button>
      <button class="big-card" data-go="count" type="button">
        ${drawApple()}
        <span class="khmer">${L("រាប់", "Count")}</span>
        <span class="card-label">${L("Count", "រាប់")}</span>
      </button>
      <button class="big-card" data-go="words" type="button">
        ${drawHello()}
        <span class="khmer">${L("ពាក្យ", "Words")}</span>
        <span class="card-label">${L("Words", "ពាក្យ")}</span>
      </button>
      <button class="big-card" data-go="colors" type="button">
        ${colorDotsSvg()}
        <span class="khmer">${L("ពណ៌", "Colors")}</span>
        <span class="card-label">${L("Colors", "ពណ៌")}</span>
      </button>
      <button class="big-card" data-go="learn" type="button">
        ${pic("hello")}
        <span class="khmer">${L("រៀន", "Learn")}</span>
        <span class="card-label">${L("Learn", "រៀន")}</span>
      </button>
    </div>
    </div>
  `;
  bindGoButtons();
}

const LEARN_SETS = [
  { id: "greet", km: "សួស្តី", en: "Hello", art: "hello" },
  { id: "family", km: "គ្រួសារ", en: "Family", art: "vocab-mom" },
  { id: "body", km: "ខ្លួន", en: "Body", art: "vocab-head" },
  { id: "home", km: "ផ្ទះ", en: "Home", art: "house" },
  { id: "school", km: "សាលា", en: "School", art: "pick-nursery" },
  { id: "hero", km: "វីរបុរស", en: "Hero", art: "hero-bunny" },
  { id: "nature", km: "មេឃ", en: "Sky", art: "sun" },
  { id: "colors", km: "ពណ៌", en: "Colors", art: "colors" },
  { id: "numbers", km: "រាប់", en: "Count", art: "apple" },
];

function renderLearn() {
  stage.innerHTML = `
    <div class="learn-grid">
      ${LEARN_SETS.map((set) => `
        <button class="learn-card" data-set="${set.id}" type="button">
          <img src="art/${set.art}.jpg" alt="" draggable="false">
          <span class="khmer">${L(set.km, set.en)}</span>
          <span class="card-label">${L(set.en, set.km)}</span>
        </button>
      `).join("")}
    </div>
  `;
  stage.querySelectorAll("[data-set]").forEach((btn) => {
    onTap(btn, () => {
      unlockAudio();
      playBoing();
      renderLearnSet(btn.dataset.set);
    });
  });
}

function renderLearnSet(setId) {
  const ids = ToddlerVocab.SETS[setId] || [];
  stage.innerHTML = `
    <div class="learn-grid">
      ${ids.map((id) => {
        const item = ToddlerVocab.word(id);
        const numberIndex = ToddlerCount.NUMBERS.findIndex((entry) => entry.id === id);
        const face = numberIndex >= 0
          ? `<span class="learn-digit">${L(ToddlerCount.NUMBERS[numberIndex].digit, String(numberIndex + 1))}</span>`
          : `<img src="art/${item.art}.jpg" alt="" draggable="false">`;
        return `
          <button class="learn-card" data-word="${id}" type="button">
            ${face}
            <span class="khmer">${L(item.km, item.en)}</span>
            <span class="card-label">${L(item.roman, item.km)}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;
  stage.querySelectorAll("[data-word]").forEach((btn) => {
    onTap(btn, () => {
      unlockAudio();
      const item = ToddlerVocab.word(btn.dataset.word);
      playClip(item.clip);
      ToddlerVocab.show(item.id);
      btn.classList.remove("bounce");
      void btn.offsetWidth;
      btn.classList.add("bounce");
    });
  });
}

function renderRoundDone() {
  stage.innerHTML = "";
  ToddlerStickers.award("khmer", { pack: "audio", done: () => ToddlerIntro.bye(playClip) });
}

function renderFood() {
  stage.innerHTML = `
    <div class="home-grid food-grid">
      <button class="big-card" data-go="cook" data-recipe="burger" type="button">
        ${drawBurger()}
        <span class="khmer">${L("ប៊ឺហ្គឺ", "Burger")}</span>
        <span class="card-label">${L("Burger", "ប៊ឺហ្គឺ")}</span>
      </button>
      <button class="big-card" data-go="cook" data-recipe="juice" type="button">
        ${drawJuice()}
        <span class="khmer">${L("ទឹកក្រូច", "Juice")}</span>
        <span class="card-label">${L("Juice", "ទឹកក្រូច")}</span>
      </button>
      <button class="big-card" data-go="cook" data-recipe="bananaMilk" type="button">
        ${drawBananaMilk()}
        <span class="khmer">${L("ទឹកដោះគោ", "Milk")}</span>
        <span class="card-label">${L("Milk", "ទឹកដោះគោ")}</span>
      </button>
      <button class="big-card" data-go="cook" data-recipe="toast" type="button">
        ${drawToast()}
        <span class="khmer">${L("នំប៉័ងអាំង", "Toast")}</span>
        <span class="card-label">${L("Toast", "នំប៉័ងអាំង")}</span>
      </button>
    </div>
  `;
  bindGoButtons();
  playClip("food");
}

function renderKitchen() {
  addedIds = [];
  mixTaps = 0;
  foodReady = false;
  stage.innerHTML = `
    <div class="kitchen">
      <div class="prompt" id="prompt">
        <span class="khmer">${wordOf(recipe)}</span>
        <span class="roman">${subOf(recipe)}</span>
      </div>
      <div class="ingredient-row" id="ingredientRow"></div>
      <button class="bowl drag-target" id="bowl" type="button">
        <div class="bowl-dish">
          <div class="bowl-contents" id="bowlContents"></div>
        </div>
        <span class="khmer">${L("ចាន", "Bowl")}</span>
      </button>
    </div>
  `;
  const row = document.getElementById("ingredientRow");
  row.style.gridTemplateColumns = `repeat(${recipe.items.length}, 1fr)`;
  shuffle(recipe.items).forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "ingredient";
    btn.type = "button";
    btn.dataset.id = item.id;
    btn.innerHTML = `${item.draw()}<span class="khmer">${wordOf(item)}</span><span class="roman">${subOf(item)}</span>`;
    onDrag(btn, "#bowl", (event) => addIngredient(item, btn, event));
    row.appendChild(btn);
  });
  onTap(document.getElementById("bowl"), (event) => tapBowl(event));
  playClip("bowl");
}

function addIngredient(item, btn, event) {
  unlockAudio();
  playBoing();
  sparkle(event.clientX, event.clientY, "#ffe27a");
  btn.classList.remove("bounce");
  void btn.offsetWidth;
  btn.classList.add("bounce");
  if (addedIds.includes(item.id) || foodReady) {
    playClip(item.id);
    return;
  }
  addedIds.push(item.id);
  playSeq([item.id, FOOD_COLORS[item.id], ToddlerCount.word(addedIds.length)]);
  btn.classList.add("used");
  flyBit(btn, document.getElementById("bowl"), item.draw(), () => {
    const contents = document.getElementById("bowlContents");
    if (!contents) return;
    const bit = document.createElement("div");
    bit.className = "bowl-bit";
    bit.innerHTML = item.draw();
    contents.appendChild(bit);
  });
  if (addedIds.length === recipe.items.length) {
    document.getElementById("bowl").classList.add("ready");
    steamBowl();
    document.getElementById("prompt").innerHTML =
      `<span class="khmer">${L("ចាន", "Bowl")}</span><span class="roman">${L("Bowl", "ចាន")}</span>`;
    playClip("bowl");
  }
}

function tapBowl(event) {
  unlockAudio();
  const bowl = document.getElementById("bowl");
  sparkle(event.clientX, event.clientY, "#fff");
  if (foodReady) {
    playClip(recipe.resultClip);
    return;
  }
  if (addedIds.length < recipe.items.length) {
    playBoing();
    playClip("bowl");
    wiggle(bowl);
    return;
  }
  mixTaps += 1;
  bowl.classList.remove("mixing");
  void bowl.offsetWidth;
  bowl.classList.add("mixing");
  playBoing();
  if (recipe.action === "mix") playClip("mix");
  if (mixTaps < 2) return;
  foodReady = true;
  bowl.classList.remove("ready", "mixing");
  bowl.classList.add("done");
  steamBowl();
  document.getElementById("bowlContents").innerHTML = recipe.draw();
  document.getElementById("prompt").innerHTML =
    `<span class="khmer">${wordOf(recipe)}</span><span class="roman">${subOf(recipe)}</span>`;
  playHappy();
  playClip(recipe.resultClip);
  cheer(L("ល្អ", "Yes"));
  earnStar();
  renderRoundDone();
}

function renderWordsGame() {
  const wordChoices = FIRST_WORDS.filter((item) => item.id !== lastWordId);
  wordTarget = wordChoices[Math.floor(Math.random() * wordChoices.length)];
  lastWordId = wordTarget.id;
  const choices = shuffle(FIRST_WORDS).slice(0, 3);
  if (!choices.some((item) => item.id === wordTarget.id)) {
    choices[0] = wordTarget;
  }
  stage.innerHTML = `
    <div class="match-game">
      <button class="prompt hear-btn drag-target" id="hearWord" type="button">
        <span class="khmer">${wordOf(wordTarget)}</span>
        <span class="roman">${subOf(wordTarget)}</span>
      </button>
      <div class="choice-row" id="choiceRow"></div>
    </div>
  `;
  onTap(document.getElementById("hearWord"), () => playTap(wordTarget.id));
  const row = document.getElementById("choiceRow");
  shuffle(choices).forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "animal-card";
    btn.type = "button";
    btn.innerHTML = `${item.draw()}<span class="khmer">${wordOf(item)}</span>`;
    onDrag(btn, "#hearWord", (event) => {
      unlockAudio();
      sparkle(event.clientX, event.clientY, "#ffe27a");
      if (item.id === wordTarget.id) {
        playHappy();
        playClip("good");
        cheer(L("ល្អ", "Yes"));
        flyBit(btn, document.getElementById("hearWord"), item.draw(), () => {});
        wordWins += 1;
        earnStar();
        waitThen(() => {
          if (screen !== "words") return;
          if (wordWins >= 4) renderRoundDone();
          else renderWordsGame();
        }, 1100);
      } else {
        playBoing();
        playTap(wordTarget.id);
        wiggle(btn);
      }
    });
    row.appendChild(btn);
  });
  playClip(wordTarget.id);
}

function renderFarm() {
  barnCount = 0;
  stage.innerHTML = `
    <div class="farm" id="farm">
      <div class="prompt farm-prompt">
        <span class="khmer">${L("កសិដ្ឋាន", "Farm")}</span>
        <span class="roman">${L("Animals", "សត្វ")}</span>
      </div>
      <button class="barn drag-target" id="barn" type="button">
        ${drawBarn()}
        <span class="khmer">${L("ផ្ទះ", "Home")}</span>
      </button>
    </div>
  `;
  const farm = document.getElementById("farm");
  shuffle(FRIENDS).forEach((friend, index) => {
    const btn = document.createElement("button");
    btn.className = "farm-animal";
    btn.type = "button";
    btn.innerHTML = friend.draw();
    btn.style.left = 3 + (index % 4) * 15 + Math.random() * 3 + "%";
    btn.style.top = 26 + Math.floor(index / 4) * 24 + Math.random() * 3 + "%";
    onDrag(btn, "#barn", (event) => moveAnimalHome(friend, btn, event));
    farm.appendChild(btn);
  });
  playClip("farm");
}

function moveAnimalHome(friend, btn, event) {
  unlockAudio();
  sparkle(event.clientX, event.clientY, "#ffe27a");
  if (btn.classList.contains("home")) {
    playClip(friend.id);
    btn.classList.remove("bounce");
    void btn.offsetWidth;
    btn.classList.add("bounce");
    return;
  }
  btn.classList.add("home", "walking");
  btn.style.left = 68 + (barnCount % 2) * 10 + "%";
  btn.style.top = 42 + Math.floor(barnCount / 2) * 14 + "%";
  const barn = document.getElementById("barn");
  barn.classList.remove("open");
  void barn.offsetWidth;
  barn.classList.add("open");
  barnCount += 1;
  playSeq([friend.id, ToddlerCount.word(barnCount)]);
  if (barnCount === FRIENDS.length) {
    playHappy();
    playClip("good");
    cheer(L("ល្អ", "Yes"));
    earnStar();
    farmTimer = waitThen(playFarmVideo, 900);
  }
}

function stopFarmVideo() {
  if (!farmVideo) return;
  ToddlerVideo.stop(farmVideo);
  farmVideo = null;
}

function playFarmVideo() {
  if (screen !== "animals") return;
  stopFarmVideo();
  farmVideo = ToddlerVideo.play({
    host: stage,
    className: "farm-video",
    src: "video/farm-home.mp4",
    caption: L("គោ", "Cow"),
    skipText: L("បន្ត", "Skip"),
    yesText: L("ល្អ", "Yes"),
    speak: () => playClip("video-tap-cow"),
    speakTap: (clip) => playTap(clip),
    playHappy,
    cheer,
    next: () => {
      farmVideo = null;
      if (screen === "animals") renderFarmWave();
    },
  });
}

function renderFarmWave() {
  let waved = 0;
  stage.innerHTML = `
    <div class="farm" id="farm">
      <div class="prompt farm-prompt">
        <span class="khmer">${L("លាហើយ", "Bye")}</span>
        <span class="roman">${L("Bye", "លាហើយ")}</span>
      </div>
    </div>
  `;
  const farm = document.getElementById("farm");
  shuffle(FRIENDS).forEach((friend, index) => {
    const btn = document.createElement("button");
    btn.className = "farm-animal";
    btn.type = "button";
    btn.innerHTML = friend.draw();
    btn.style.left = 4 + (index % 4) * 22 + "%";
    btn.style.top = 28 + Math.floor(index / 4) * 28 + "%";
    onTap(btn, (event) => {
      playClip(friend.id);
      sparkle(event.clientX, event.clientY, "#ffe27a");
      if (btn.classList.contains("home")) return;
      btn.classList.add("home", "bounce");
      waved += 1;
      if (waved >= FRIENDS.length) {
        playHappy();
        earnStar();
        renderRoundDone();
      }
    });
    farm.appendChild(btn);
  });
  playClip("farm-wave");
}

function renderCountGame() {
  countTarget = 1 + Math.floor(Math.random() * 5);
  basketCount = 0;
  countFruit = COUNT_FRUITS[Math.floor(Math.random() * COUNT_FRUITS.length)];
  const number = NUMBERS[countTarget - 1];
  stage.innerHTML = `
    <div class="count-game">
      <button class="prompt hear-btn" id="hearCount" type="button">
        <span class="khmer">${L(number.digit + " " + number.khmer, String(countTarget))}</span>
        <span class="roman">${L(String(countTarget), number.khmer)}</span>
      </button>
      <div class="count-row" id="countRow"></div>
      <button class="basket drag-target" id="basket" type="button">
        <div class="basket-contents" id="basketContents"></div>
        <span class="khmer">${L("រាប់", "Count")}</span>
      </button>
    </div>
  `;
  onTap(document.getElementById("hearCount"), () => playTap(number.id));
  const row = document.getElementById("countRow");
  for (let i = 0; i < countTarget; i += 1) {
    const btn = document.createElement("button");
    btn.className = "apple-btn";
    btn.type = "button";
    btn.innerHTML = countFruit.draw();
    onDrag(btn, "#basket", (event) => addAppleToBasket(btn, event));
    row.appendChild(btn);
  }
  playClip(number.id);
}

function addAppleToBasket(btn, event) {
  if (btn.classList.contains("counted")) return;
  if (window.ToddlerSay && ToddlerSay.busy && ToddlerSay.busy()) return;
  unlockAudio();
  const basket = document.getElementById("basket");
  if (basketCount >= countTarget) {
    playBoing();
    wiggle(basket);
    playClip(NUMBERS[countTarget - 1].id);
    return;
  }
  btn.classList.add("counted", "bounce");
  basketCount += 1;
  playBoing();
  playClip(NUMBERS[basketCount - 1].id);
  sparkle(event.clientX, event.clientY, "#ff5a5a");
  flyBit(btn, document.getElementById("basket"), countFruit.draw(), () => {
    const basketContents = document.getElementById("basketContents");
    if (!basketContents) return;
    const bit = document.createElement("div");
    bit.className = "basket-bit";
    bit.innerHTML = countFruit.draw();
    basketContents.appendChild(bit);
  });
  if (basketCount === countTarget) {
    playHappy();
    playClip("good");
    basket.classList.remove("full");
    void basket.offsetWidth;
    basket.classList.add("full");
    cheer(NUMBERS[countTarget - 1].digit);
    countWins += 1;
    earnStar();
    countTimer = waitThen(() => {
      if (screen !== "count") return;
      if (countWins >= 3) renderRoundDone("count");
      else renderCountGame();
    }, 1500);
  }
}

function shuffle(list) {
  return list
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map((entry) => entry.item);
}

function renderColors() {
  pickColor();
  stage.innerHTML = `
    <div class="match-game">
      <div class="prompt" id="prompt"></div>
      <div class="target drag-target" id="target"></div>
      <div class="choice-row" id="choiceRow"></div>
    </div>
  `;
  paintColorTarget();
  const row = document.getElementById("choiceRow");
  shuffle(COLORS).forEach((color) => {
    const btn = document.createElement("button");
    btn.className = "color-blob";
    btn.type = "button";
    btn.style.background = color.hex;
    btn.setAttribute("aria-label", color.english);
    onDrag(btn, "#target", (event) => {
      unlockAudio();
      sparkle(event.clientX, event.clientY, color.hex);
      if (color.id === targetColor.id) {
        playHappy();
        playClip("good");
        cheer(L("ល្អ", "Yes"));
        const target = document.getElementById("target");
        target.classList.remove("splash");
        void target.offsetWidth;
        target.classList.add("splash");
        colorWins += 1;
        earnStar();
        if (colorWins >= 4) {
          waitThen(() => renderRoundDone(), 900);
          return;
        }
        pickColor();
        paintColorTarget();
        waitThen(() => playClip(targetColor.id), 900);
      } else {
        playBoing();
        playClip(color.id);
        wiggle(btn);
      }
    });
    row.appendChild(btn);
  });
  playClip(targetColor.id);
}

function pickColor() {
  targetColor = COLORS[Math.floor(Math.random() * COLORS.length)];
}

function paintColorTarget() {
  const target = document.getElementById("target");
  const prompt = document.getElementById("prompt");
  if (target) target.style.background = targetColor.hex;
  if (prompt) {
    prompt.innerHTML = `<span class="khmer">${wordOf(targetColor)}</span><span class="roman">${subOf(targetColor)}</span>`;
  }
}

function wiggle(el) {
  el.classList.remove("wiggle");
  void el.offsetWidth;
  el.classList.add("wiggle");
}

function steamBowl() {
  const bowl = document.getElementById("bowl");
  if (!bowl) return;
  const steam = document.createElement("div");
  steam.className = "bowl-steam";
  bowl.appendChild(steam);
  setTimeout(() => steam.remove(), 900);
}

function flyBit(fromEl, toEl, art, done) {
  if (!fromEl || !toEl) return;
  const mine = flyToken;
  const from = fromEl.getBoundingClientRect();
  const to = toEl.getBoundingClientRect();
  const flyer = document.createElement("div");
  flyer.className = "fly-piece";
  flyer.innerHTML = art;
  document.body.appendChild(flyer);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + to.height / 2;
  const started = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - started) / 620);
    const ease = 1 - Math.pow(1 - t, 3);
    flyer.style.left = startX + (endX - startX) * ease - 36 + "px";
    flyer.style.top = startY + (endY - startY) * ease - Math.sin(Math.PI * ease) * 80 - 36 + "px";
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

function svgWrap(inner) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
}

function drawHello() { return pic("hello"); }
function drawThanks() { return pic("thanks"); }
function drawYes() { return pic("yes"); }
function drawNo() { return pic("no"); }
function drawBye() { return pic("bye"); }
function drawGood() { return pic("good"); }
function drawDog() { return pic("dog"); }
function drawCat() { return pic("cat"); }
function drawCow() { return pic("cow"); }
function drawDuck() { return pic("duck"); }
function drawFrog() { return pic("frog"); }
function drawPig() { return pic("pig"); }
function drawBird() { return pic("bird"); }
function drawFish() { return pic("fish"); }
function drawToast() { return pic("toast"); }
function drawCheese() { return pic("cheese"); }
function drawApple() { return pic("apple"); }
function colorDotsSvg() { return pic("colors"); }
function drawBread() { return pic("bread"); }
function drawMeat() { return pic("meat"); }
function drawSalad() { return pic("salad"); }
function drawTomato() { return pic("tomato"); }
function drawOrange() { return pic("orange"); }
function drawWater() { return pic("water"); }
function drawBanana() { return pic("banana"); }
function drawMilk() { return pic("milk"); }
function drawBurger() { return pic("burger"); }
function drawJuice() { return pic("juice"); }
function drawBananaMilk() { return pic("banana-milk"); }
function drawBarn() { return pic("barn"); }

onTap(startBtn, () => {
  if (startGate.classList.contains("gone")) return;
  unlockAudio();
  playHappy();
  startGate.classList.add("gone");
  ToddlerIntro.start({ game: "khmer", play: playClip, done: () => setScreen("home") });
});

onTap(homeBtn, () => {
  playBoing();
  if (screen === "cook") setScreen("food");
  else setScreen("home");
});

onTap(settingsBtn, () => ToddlerLang.openSettings());

ToddlerLang.setSoundControl({
  isOn: () => soundOn,
  toggle: () => {
    soundOn = !soundOn;
    if (!soundOn) hush();
  },
});

function paintKhmerChrome() {
  settingsBtn.textContent = ToddlerLang.settingsLabel();
  document.querySelector(".games-link").textContent = "Games";
  homeBtn.lastChild.textContent = L(" ផ្ទះ", " Home");
  document.querySelector(".start-label").textContent = L("លេង", "Play");
  document.querySelector("h1").textContent = L("ខ្មែរ", "Khmer");
  document.querySelector(".start-khmer").textContent = L("សួស្តី", "Hello");
}
paintKhmerChrome();

document.addEventListener("contextmenu", (event) => event.preventDefault());
