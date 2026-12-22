// Every child-facing word on screen is spoken, and a tap on the word says it again.
(function () {
  const WORDS = [
    ["say-zero", "សូន្យ", "zero", "0", "០"],
    ["say-one", "មួយ", "one", "1", "១"],
    ["say-two", "ពីរ", "two", "2", "២"],
    ["say-three", "បី", "three", "3", "៣"],
    ["say-four", "បួន", "four", "4", "៤"],
    ["say-five", "ប្រាំ", "five", "5", "៥"],
    ["say-six", "ប្រាំមួយ", "six", "6", "៦"],
    ["say-seven", "ប្រាំពីរ", "seven", "7", "៧"],
    ["say-eight", "ប្រាំបី", "eight", "8", "៨"],
    ["say-nine", "ប្រាំបួន", "nine", "9", "៩"],
    ["say-ten", "ដប់", "ten", "10", "១០"],
    ["say-eleven", "ដប់មួយ", "eleven", "11", "១១"],
    ["say-twelve", "ដប់ពីរ", "twelve", "12", "១២"],
    ["say-thirteen", "ដប់បី", "thirteen", "13", "១៣"],
    ["say-fourteen", "ដប់បួន", "fourteen", "14", "១៤"],
    ["say-fifteen", "ដប់ប្រាំ", "fifteen", "15", "១៥"],
    ["say-sixteen", "ដប់ប្រាំមួយ", "sixteen", "16", "១៦"],
    ["say-seventeen", "ដប់ប្រាំពីរ", "seventeen", "17", "១៧"],
    ["say-eighteen", "ដប់ប្រាំបី", "eighteen", "18", "១៨"],
    ["say-nineteen", "ដប់ប្រាំបួន", "nineteen", "19", "១៩"],
    ["say-twenty", "ម្ភៃ", "twenty", "20", "២០"],
    ["say-hello", "សួស្តី", "hello"],
    ["say-how", "សុខសប្បាយ", "how"],
    ["say-fine", "សប្បាយ", "fine"],
    ["say-thanks", "អរគុណ", "thanks"],
    ["say-please", "សូម", "please"],
    ["say-bye", "លាហើយ", "bye"],
    ["say-yes", "បាទ", "yes"],
    ["say-no", "ទេ", "no"],
    ["say-good", "ល្អ", "good"],
    ["say-play", "លេង", "play"],
    ["say-skip", "បន្ត", "skip"],
    ["say-games", "ល្បែង", "games"],
    ["say-home", "ផ្ទះ", "home", "house"],
    ["say-khmer", "ខ្មែរ", "khmer"],
    ["say-learn", "រៀន", "learn"],
    ["say-words", "ពាក្យ", "words"],
    ["say-count", "រាប់", "count"],
    ["say-colors", "ពណ៌", "colors"],
    ["say-food", "អាហារ", "food"],
    ["say-animals", "សត្វ", "animals"],
    ["say-farm", "កសិដ្ឋាន", "farm"],
    ["say-family", "គ្រួសារ", "family"],
    ["say-body", "ខ្លួន", "body"],
    ["say-sky", "មេឃ", "sky"],
    ["say-hospital", "មន្ទីរពេទ្យ", "hospital"],
    ["say-christmas", "ណូអែល", "christmas"],
    ["say-firetruck", "ឡានទឹក", "fire truck"],
    ["say-fire", "ភ្លើង", "fire"],
    ["say-rocket", "រ៉ុក្កែត", "rocket"],
    ["say-dinosaur", "ដាយណូស័រ", "dinosaur", "dinosaurs"],
    ["say-nursery", "សាលា", "nursery"],
    ["say-school", "សាលា", "school"],
    ["say-hero", "វីរបុរស", "hero"],
    ["say-go", "ទៅ", "go"],
    ["say-wait", "រង់ចាំ", "wait"],
    ["say-beep", "ប៊ីប", "beep"],
    ["say-star", "ផ្កាយ", "star"],
    ["say-stars", "ផ្កាយ", "stars"],
    ["say-red", "ក្រហម", "red"],
    ["say-yellow", "លឿង", "yellow"],
    ["say-blue", "ខៀវ", "blue"],
    ["say-green", "បៃតង", "green"],
    ["say-purple", "ស្វាយ", "purple"],
    ["say-door", "ទ្វារ", "door"],
    ["say-open", "បើក", "open"],
    ["say-bell", "កណ្ដឹង", "bell"],
    ["say-desk", "តុ", "desk"],
    ["say-doctor", "គ្រូពេទ្យ", "doctor"],
    ["say-listen", "ស្តាប់", "listen"],
    ["say-sticker", "ស្ទីគ័រ", "sticker"],
    ["say-stickers", "ស្ទីគ័រ", "stickers"],
    ["say-hands", "ដៃ", "hands"],
    ["say-soap", "សាប៊ូ", "soap"],
    ["say-water", "ទឹក", "water"],
    ["say-towel", "កន្សែង", "towel"],
    ["say-coat", "អាវ", "coat"],
    ["say-room", "បន្ទប់", "room"],
    ["say-friends", "មិត្ត", "friends"],
    ["say-friend", "មិត្ត", "friend"],
    ["say-better", "ល្អ", "better"],
    ["say-bandage", "បង់រុំ", "bandage"],
    ["say-cloth", "ក្រណាត់", "cloth"],
    ["say-ice", "ទឹកកក", "ice"],
    ["say-light", "ភ្លើង", "light"],
    ["say-drops", "ដំណក់", "drops"],
    ["say-hug", "ឱប", "hug"],
    ["say-tea", "តែក្តៅ", "tea"],
    ["say-medicine", "ថ្នាំ", "medicine"],
    ["say-thermo", "ទែម៉ូម៉ែត្រ", "thermometer"],
    ["say-knee", "ជង្គង់", "knee"],
    ["say-tummy", "ពោះ", "tummy"],
    ["say-cough", "ក្អក", "cough"],
    ["say-fever", "គ្រុន", "fever"],
    ["say-ear", "ត្រចៀក", "ear"],
    ["say-bump", "ដុំពក", "bump"],
    ["say-arm", "ដៃ", "arm"],
    ["say-bear", "ខ្លាឃ្មុំ", "bear"],
    ["say-bunny", "ទន្សាយ", "bunny"],
    ["say-dog", "ឆ្កែ", "dog"],
    ["say-cat", "ឆ្មា", "cat"],
    ["say-duck", "ទា", "duck"],
    ["say-frog", "កង្កែប", "frog"],
    ["say-cape", "អាវគ្រប", "cape"],
    ["say-mask", "របាំងមុខ", "mask"],
    ["say-fly", "ហោះ", "fly"],
    ["say-wave", "គ្រវីដៃ", "wave"],
    ["say-teacher", "គ្រូ", "teacher"],
    ["say-bag", "កាបូប", "bag"],
    ["say-backpack", "កាបូប", "backpack"],
    ["say-apple", "ផ្លែប៉ោម", "apple"],
    ["say-ball", "បាល់", "ball"],
    ["say-book", "សៀវភៅ", "book"],
    ["say-blocks", "ដុំឈើ", "blocks"],
    ["say-jeep", "ឡាន", "jeep"],
    ["say-car", "ឡាន", "car"],
    ["say-road", "ផ្លូវ", "road"],
    ["say-roar", "គ្រហឹម", "roar"],
    ["say-brush", "ច្រាស", "brush"],
    ["say-leaf", "ស្លឹក", "leaf"],
    ["say-egg", "ពង", "egg"],
    ["say-yummy", "ឆ្ងាញ់", "yummy"],
    ["say-party", "ពិធី", "party"],
    ["say-hat", "មួក", "hat"],
    ["say-boots", "ស្បែកជើង", "boots"],
    ["say-long", "កវែង", "long"],
    ["say-orange", "ក្រូច", "orange"],
    ["say-fruit", "ផ្លែឈើ", "fruit"],
    ["say-flower", "ផ្កា", "flower"],
    ["say-fuel", "ប្រេង", "fuel"],
    ["say-flag", "ទង់", "flag"],
    ["say-rock", "ថ្ម", "rock"],
    ["say-hop", "លោត", "hop"],
    ["say-moon", "ព្រះច័ន្ទ", "moon"],
    ["say-helmet", "មួក", "helmet"],
    ["say-suit", "ឈុត", "suit"],
    ["say-siren", "ស៊ីរ៉ែន", "siren"],
    ["say-hose", "ទុយោ", "hose"],
    ["say-ladder", "ជណ្ដើរ", "ladder"],
    ["say-blanket", "ភួយ", "blanket"],
    ["say-safe", "សុវត្ថិភាព", "safe"],
    ["say-tree", "ដើមឈើ", "tree"],
    ["say-present", "អំណោយ", "present"],
    ["say-santa", "តាណូអែល", "santa"],
    ["say-window", "បង្អួច", "window"],
    ["say-candy", "ស្ករគ្រាប់", "candy"],
    ["say-snowflake", "ព្រិល", "snowflake"],
    ["say-cane", "ស្ករ", "cane"],
    ["say-stocking", "ស្រោមជើង", "stocking"],
    ["say-paper", "ក្រដាស", "paper"],
    ["say-ribbon", "ខ្សែបូ", "ribbon"],
    ["say-bow", "បូ", "bow"],
    ["say-sleigh", "រទេះ", "sleigh"],
    ["say-burger", "ប៊ឺហ្គឺ", "burger"],
    ["say-juice", "ទឹកក្រូច", "juice"],
    ["say-milk", "ទឹកដោះគោ", "milk"],
    ["say-toast", "នំប៉័ងអាំង", "toast"],
    ["say-bowl", "ចាន", "bowl"],
    ["say-bread", "នំប៉័ង", "bread"],
    ["say-meat", "សាច់", "meat"],
    ["say-salad", "សាឡាត់", "salad"],
    ["say-tomato", "ប៉េងប៉ោះ", "tomato"],
    ["say-banana", "ចេក", "banana"],
    ["say-cheese", "ឈីស", "cheese"],
    ["say-cow", "គោ", "cow"],
    ["say-pig", "ជ្រូក", "pig"],
    ["say-bird", "បក្សី", "bird"],
    ["say-fish", "ត្រី", "fish"],
    ["say-mom", "ម៉ាក់", "mom"],
    ["say-dad", "ប៉ា", "dad"],
    ["say-baby", "កូនង៉ា", "baby"],
    ["say-grandma", "យាយ", "grandma"],
    ["say-grandpa", "តា", "grandpa"],
    ["say-sister", "បងស្រី", "sister"],
    ["say-brother", "បងប្រុស", "brother"],
    ["say-head", "ក្បាល", "head"],
    ["say-eyes", "ភ្នែក", "eyes"],
    ["say-feet", "ជើង", "feet"],
    ["say-nose", "ច្រមុះ", "nose"],
    ["say-mouth", "មាត់", "mouth"],
    ["say-ears", "ត្រចៀក", "ears"],
    ["say-bed", "គ្រែ", "bed"],
    ["say-eat", "ញ៉ាំ", "eat"],
    ["say-sleep", "គេង", "sleep"],
    ["say-cup", "ពែង", "cup"],
    ["say-chair", "កៅអី", "chair"],
    ["say-happy", "សប្បាយ", "happy"],
    ["say-help", "ជួយ", "help"],
    ["say-sun", "ព្រះអាទិត្យ", "sun"],
    ["say-close", "បិទ", "close"],
    ["say-glow", "ភ្លឺ", "glow"],
    ["say-shiny", "ភ្លឺ", "shiny"],
    ["say-balloons", "ប៉េងប៉ោង", "balloons"],
    ["say-rainbow", "ឥន្ទធនូ", "rainbow"],
    ["say-crown", "មកុដ", "crown"],
  ];

  const byText = new Map();
  WORDS.forEach((row) => {
    row.slice(1).forEach((text) => {
      const key = String(text).trim().toLowerCase();
      if (key && !byText.has(key)) byText.set(key, row[0]);
    });
  });

  let current = null;
  let lastStart = 0;

  function pageName() {
    return (location.pathname.split("/").pop() || "play.html").toLowerCase();
  }

  function pack() {
    return pageName() === "index.html" ? "audio" : "voice";
  }

  function url(clip) {
    return pack() === "audio" ? ToddlerLang.audioUrl(clip) : ToddlerLang.voiceUrl(clip);
  }

  function soundOn() {
    return !window.ToddlerLang || !ToddlerLang.isSoundOn || ToddlerLang.isSoundOn();
  }

  function stop() {
    if (!current) return;
    current.pause();
    current = null;
  }

  function speakClip(clip) {
    if (!clip || !soundOn()) return Promise.resolve();
    stop();
    lastStart = Date.now();
    current = new Audio(url(clip));
    return current.play().catch(() => {});
  }

  function clipsFor(text, el) {
    const raw = String(text || "").replace(/\s+/g, " ").trim();
    if (!raw) return [];
    const whole = byText.get(raw.toLowerCase());
    if (whole) return [pickFire(whole, raw, el)];
    const parts = raw.split(/[\s/·,]+/).filter(Boolean);
    const clips = [];
    parts.forEach((part) => {
      const clip = byText.get(part.toLowerCase());
      if (clip) clips.push(pickFire(clip, part, el));
    });
    return clips;
  }

  function pickFire(clip, text, el) {
    const word = String(text).toLowerCase();
    if (word === "yes" && el && el.closest && el.closest(".cheer")) return "say-good";
    if (word !== "fire") return clip;
    const hose = el && el.closest && el.closest(".prompt, .hear-btn, .tool-name");
    return hose ? "say-fire" : "say-firetruck";
  }

  function speakText(text, el) {
    const clips = clipsFor(text, el);
    if (!clips.length) return Promise.resolve();
    return speakSeq(clips);
  }

  function speakSeq(clips) {
    if (!clips.length || !soundOn()) return Promise.resolve();
    stop();
    lastStart = Date.now();
    return new Promise((resolve) => {
      const playNext = (index) => {
        if (index >= clips.length) {
          resolve();
          return;
        }
        current = new Audio(url(clips[index]));
        current.onended = () => playNext(index + 1);
        current.play().catch(() => playNext(index + 1));
      };
      playNext(0);
    });
  }

  function lead(clips) {
    const extra = [];
    document.querySelectorAll(".prompt, .hear-btn, .video-caption, .video-tap:not(.hidden), .drive-prompt").forEach((el) => {
      const text = visibleText(el);
      el.dataset.said = text;
      clipsFor(text, el).forEach((clip) => {
        if (!clips.includes(clip) && !extra.includes(clip)) extra.push(clip);
      });
    });
    return extra.concat(clips || []);
  }

  function visibleText(el) {
    if (!el) return "";
    const khmer = el.querySelector && el.querySelector(".khmer, .start-title, .start-khmer, .pick-title, .intro-km");
    if (khmer && khmer.textContent.trim()) return khmer.textContent.trim();
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  const AUTO = ".start-title, .start-khmer, .start-label, .intro-km, .intro-next, #pickTitle, .prompt, .hear-btn, .video-caption, .video-tap, .cheer, .sticker-award-text, .sticker-book-title, .sticker-book-head, .drive-prompt, h1";

  function speakNew(root) {
    const nodes = [];
    if (root.matches && root.matches(AUTO)) nodes.push(root);
    if (root.querySelectorAll) root.querySelectorAll(AUTO).forEach((el) => nodes.push(el));
    const queue = [];
    nodes.forEach((el) => {
      if (el.classList.contains("hidden") || el.closest(".start-gate.gone")) return;
      if (el.matches("h1") && document.getElementById("startGate") && !document.getElementById("startGate").classList.contains("gone")) return;
      if (el.classList.contains("video-tap") && el.classList.contains("hidden")) return;
      const text = visibleText(el);
      if (!text || el.dataset.said === text) return;
      el.dataset.said = text;
      queue.push({ text, el });
    });
    if (!queue.length) return;
    setTimeout(() => {
      const pending = queue.filter((item) => item.el.isConnected && item.el.dataset.said === item.text);
      if (!pending.length) return;
      if (Date.now() - lastStart < 300) return;
      speakSeq(pending.flatMap((item) => clipsFor(item.text, item.el)));
    }, 180);
  }

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("#settingsLayer, #settingsBtn, .settings-layer")) return;
    const card = event.target.closest("a.pick-card");
    if (card) {
      event.preventDefault();
      const title = card.querySelector(".pick-title");
      speakText(title ? title.textContent : card.textContent, title || card);
      const href = card.getAttribute("href");
      setTimeout(() => { location.href = href; }, 800);
      return;
    }
    const host = event.target.closest("button, a, .prompt, .video-caption, .video-tap, .khmer, .card-label, .lobby-label, .tool-name, .need, .chart-label, .cheer, .sticker-award-text, .vocab-chip, h1, .start-title, .start-label, .start-khmer, .intro-km, .pick-title, .drive-meter, .star-bag");
    if (!host) return;
    const text = visibleText(host);
    if (clipsFor(text, host).length) speakText(text, host);
  }, true);

  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) speakNew(node);
      });
      if (record.type === "characterData" && record.target.parentElement) speakNew(record.target.parentElement);
    });
  });

  function startWatch() {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    speakNew(document.body);
  }

  if (document.body) startWatch();
  else document.addEventListener("DOMContentLoaded", startWatch);

  window.ToddlerSay = { clipsFor, speakText, speakClip, speakSeq, lead, stop };
})();
