// Every subgame starts with the same greeting words, then a short intro to that game.
(function () {
  const GREETINGS = ["hello", "how", "fine", "thanks", "please"];

  const GAME_INTRO = {
    hospital: { art: "pick-hospital", km: "មន្ទីរពេទ្យ", en: "Hospital", clip: "intro-hospital", word: "hospital", gameCard: true },
    christmas: { art: "pick-christmas", km: "ណូអែល", en: "Christmas", clip: "intro-christmas", word: "happy", gameCard: true },
    fire: { art: "pick-fire", km: "ឡានទឹក", en: "Fire engine", clip: "intro-fire", word: "help", gameCard: true },
    rocket: { art: "pick-rocket", km: "រ៉ុក្កែត", en: "Rocket", clip: "intro-rocket", word: "fly", gameCard: true },
    dino: { art: "pick-dino", km: "ដាយណូស័រ", en: "Dinosaurs", clip: "intro-dino", word: "baby", gameCard: true },
    khmer: { art: "pick-khmer", km: "ខ្មែរ", en: "Khmer", clip: "intro-khmer", word: "hello", gameCard: true },
    nursery: { art: "pick-nursery", km: "សាលា", en: "Nursery", clip: "intro-nursery", word: "school", gameCard: true },
    hero: { art: "pick-hero", km: "វីរបុរស", en: "Superhero", clip: "intro-hero", word: "hero", gameCard: true },
  };

  function start(opts) {
    const play = opts.play;
    const cards = GREETINGS.map((id) => {
      const item = ToddlerVocab.word(id);
      return { art: item.art, km: item.km, en: item.en, roman: item.roman, clip: item.clip, word: item.id };
    });
    const game = GAME_INTRO[opts.game];
    if (game) cards.push(game);
    let index = 0;
    const layer = document.createElement("div");
    layer.id = "introLayer";
    layer.className = "intro-layer";
    document.body.appendChild(layer);

    function paint() {
      const card = cards[index];
      const en = ToddlerLang.isEn();
      const last = index === cards.length - 1;
      layer.innerHTML = `
        <div class="intro-card">
          <div class="intro-count">${index + 1} / ${cards.length}</div>
          <button class="intro-pic" id="introPic" type="button">
            <img src="art/${card.art}.jpg" alt="" draggable="false">
          </button>
          <div class="intro-km">${en ? card.en : card.km}</div>
          ${card.gameCard ? "" : `<div class="intro-roman">${en ? card.km : (card.roman || "")}</div>`}
          ${card.gameCard ? "" : `<div class="intro-hint">${en ? "Tap the picture to hear it again" : "ចុចរូបដើម្បីឮម្ដងទៀត"}</div>`}
          <button class="intro-next" id="introNext" type="button">${last ? (en ? "Let's play" : "តោះលេង") : (en ? "Next" : "បន្ត")}</button>
        </div>
      `;
      if (card.word) ToddlerVocab.show(card.word);
      play(card.clip);
      layer.querySelector("#introPic").addEventListener("pointerdown", (event) => {
        event.preventDefault();
        play(card.clip);
      });
      layer.querySelector("#introNext").addEventListener("pointerdown", (event) => {
        event.preventDefault();
        index += 1;
        if (index >= cards.length) {
          layer.remove();
          opts.done();
          return;
        }
        paint();
      });
    }

    paint();
  }

  window.ToddlerIntro = { start, GAME_INTRO };
})();
