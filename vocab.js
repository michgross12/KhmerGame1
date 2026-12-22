// Khmer words the child hears and sees. Heard words stay in the word book.
(function () {
  const KEY = "toddlerWordsHeard";

  const WORDS = {
    hello: { id: "hello", km: "សួស្តី", roman: "suo-sdey", en: "hello", art: "hello", clip: "intro-hello" },
    how: { id: "how", km: "សុខសប្បាយទេ", roman: "sok-sabbay te", en: "how are you", art: "hello", clip: "intro-how" },
    fine: { id: "fine", km: "ខ្ញុំសុខសប្បាយ", roman: "knhom sok-sabbay", en: "I am fine", art: "good", clip: "intro-fine" },
    thanks: { id: "thanks", km: "អរគុណ", roman: "ar-kun", en: "thank you", art: "thanks", clip: "intro-thanks" },
    please: { id: "please", km: "សូម", roman: "som", en: "please", art: "hello", clip: "intro-please" },
    bye: { id: "bye", km: "លាហើយ", roman: "lea-haey", en: "bye", art: "bye", clip: "intro-bye" },
    yes: { id: "yes", km: "បាទ", roman: "baat", en: "yes", art: "yes", clip: "intro-yes" },
    no: { id: "no", km: "ទេ", roman: "tei", en: "no", art: "no", clip: "intro-no" },
    mom: { id: "mom", km: "ម៉ាក់", roman: "mak", en: "mom", art: "vocab-mom", clip: "word-mom" },
    dad: { id: "dad", km: "ប៉ា", roman: "pa", en: "dad", art: "vocab-dad", clip: "word-dad" },
    baby: { id: "baby", km: "កូនង៉ា", roman: "koun-nga", en: "baby", art: "vocab-baby", clip: "word-baby" },
    friend: { id: "friend", km: "មិត្ត", roman: "mit", en: "friend", art: "bunny", clip: "word-friend" },
    head: { id: "head", km: "ក្បាល", roman: "kbal", en: "head", art: "vocab-head", clip: "word-head" },
    eyes: { id: "eyes", km: "ភ្នែក", roman: "phnek", en: "eyes", art: "vocab-eyes", clip: "word-eyes" },
    hands: { id: "hands", km: "ដៃ", roman: "dai", en: "hands", art: "vocab-hands", clip: "word-hands" },
    feet: { id: "feet", km: "ជើង", roman: "cheung", en: "feet", art: "vocab-feet", clip: "word-feet" },
    house: { id: "house", km: "ផ្ទះ", roman: "phteah", en: "house", art: "house", clip: "word-house" },
    water: { id: "water", km: "ទឹក", roman: "tuk", en: "water", art: "water", clip: "word-water" },
    bed: { id: "bed", km: "គ្រែ", roman: "krey", en: "bed", art: "vocab-bed", clip: "word-bed" },
    food: { id: "food", km: "អាហារ", roman: "ahar", en: "food", art: "apple", clip: "word-food" },
    eat: { id: "eat", km: "ញ៉ាំ", roman: "nyam", en: "eat", art: "vocab-eat", clip: "word-eat" },
    sleep: { id: "sleep", km: "គេង", roman: "keng", en: "sleep", art: "vocab-sleep", clip: "word-sleep" },
    play: { id: "play", km: "លេង", roman: "leng", en: "play", art: "ball", clip: "word-play" },
    happy: { id: "happy", km: "សប្បាយ", roman: "sabbay", en: "happy", art: "vocab-happy", clip: "word-happy" },
    school: { id: "school", km: "សាលា", roman: "sala", en: "school", art: "pick-nursery", clip: "word-school" },
    teacher: { id: "teacher", km: "គ្រូ", roman: "kru", en: "teacher", art: "teacher", clip: "word-teacher" },
    bag: { id: "bag", km: "កាបូប", roman: "ka-bop", en: "bag", art: "pack", clip: "word-bag" },
    book: { id: "book", km: "សៀវភៅ", roman: "siev-phov", en: "book", art: "book", clip: "word-book" },
    ball: { id: "ball", km: "បាល់", roman: "bal", en: "ball", art: "ball", clip: "word-ball" },
    coat: { id: "coat", km: "អាវ", roman: "av", en: "coat", art: "coat", clip: "word-coat" },
    blocks: { id: "blocks", km: "ដុំឈើ", roman: "dom chheu", en: "blocks", art: "blocks", clip: "word-blocks" },
    hero: { id: "hero", km: "វីរបុរស", roman: "virak-boros", en: "hero", art: "hero-bunny", clip: "word-hero" },
    cape: { id: "cape", km: "អាវគ្រប", roman: "av krorb", en: "cape", art: "hero-cape", clip: "word-cape" },
    mask: { id: "mask", km: "របាំងមុខ", roman: "robang muk", en: "mask", art: "hero-mask", clip: "word-mask" },
    fly: { id: "fly", km: "ហោះ", roman: "hoh", en: "fly", art: "pick-hero", clip: "word-fly" },
    help: { id: "help", km: "ជួយ", roman: "chuoy", en: "help", art: "puppy", clip: "word-help" },
    dog: { id: "dog", km: "ឆ្កែ", roman: "chhkae", en: "dog", art: "puppy", clip: "word-dog" },
    cat: { id: "cat", km: "ឆ្មា", roman: "chhma", en: "cat", art: "kitten", clip: "word-cat" },
    doctor: { id: "doctor", km: "គ្រូពេទ្យ", roman: "kru-pet", en: "doctor", art: "doctor", clip: "word-doctor" },
    hospital: { id: "hospital", km: "មន្ទីរពេទ្យ", roman: "monti-pet", en: "hospital", art: "hospital", clip: "word-hospital" },
  };

  const SETS = {
    greet: ["hello", "how", "fine", "thanks", "please", "bye", "yes", "no"],
    family: ["mom", "dad", "baby", "friend"],
    body: ["head", "eyes", "hands", "feet"],
    home: ["house", "water", "bed", "food", "eat", "sleep"],
    school: ["school", "teacher", "bag", "book", "ball", "coat", "blocks", "play"],
    hero: ["hero", "cape", "mask", "fly", "help", "dog", "cat", "happy"],
  };

  function heard() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (err) {
      return [];
    }
  }

  function remember(id) {
    const list = heard();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(KEY, JSON.stringify(list));
    }
  }

  function word(id) {
    return WORDS[id];
  }

  function show(id) {
    const item = WORDS[id];
    if (!item) return;
    remember(id);
    let chip = document.getElementById("vocabChip");
    if (!chip) {
      chip = document.createElement("div");
      chip.id = "vocabChip";
      chip.className = "vocab-chip";
      document.body.appendChild(chip);
    }
    const en = window.ToddlerLang && ToddlerLang.isEn();
    chip.innerHTML = `
      <span class="vocab-chip-km">${en ? item.en : item.km}</span>
      <span class="vocab-chip-roman">${en ? item.km : item.roman}</span>
    `;
    chip.classList.remove("pop");
    void chip.offsetWidth;
    chip.classList.add("pop");
    clearTimeout(show.timer);
    show.timer = setTimeout(() => chip.classList.remove("pop"), 2200);
  }

  function paintBook(host) {
    if (!host) return;
    const list = heard().map((id) => WORDS[id]).filter(Boolean);
    const en = window.ToddlerLang && ToddlerLang.isEn();
    if (!list.length) {
      host.innerHTML = `<div class="word-book-empty">${en ? "Words he hears will appear here." : "ពាក្យដែលគាត់ឮនឹងមកទីនេះ"}</div>`;
      return;
    }
    host.innerHTML = list.slice(-12).map((item) => `
      <button class="word-book-item" type="button" data-word="${item.id}">
        <img src="art/${item.art}.jpg" alt="" draggable="false">
        <span>${en ? item.en : item.km}</span>
      </button>
    `).join("");
  }

  window.ToddlerVocab = { WORDS, SETS, word, show, remember, heard, paintBook };
})();
