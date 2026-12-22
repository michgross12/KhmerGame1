// A sticker for every finished game. Every 5 stickers awards a prize on the home page.
(function () {
  const KEY = "toddlerStickers";
  const FRESH = "toddlerStickerFresh";

  function shot(name) {
    return pic(name);
  }

  const CATALOG = {
    hospital: [
      { id: "h-cross", draw: () => shot("cross") },
      { id: "h-ambulance", draw: () => shot("ambulance") },
      { id: "h-heart", draw: () => shot("heart") },
      { id: "h-bandage", draw: () => shot("bandage") },
      { id: "h-bear", draw: () => shot("bear") },
      { id: "h-star", draw: () => shot("star") },
    ],
    christmas: [
      { id: "c-tree", draw: () => shot("tree") },
      { id: "c-gift", draw: () => shot("gift") },
      { id: "c-star", draw: () => shot("star") },
      { id: "c-cookie", draw: () => shot("cookie") },
      { id: "c-sleigh", draw: () => shot("sleigh") },
      { id: "c-snow", draw: () => shot("snow") },
    ],
    fire: [
      { id: "f-truck", draw: () => shot("fire-truck") },
      { id: "f-hat", draw: () => shot("fire-hat") },
      { id: "f-hose", draw: () => shot("hose") },
      { id: "f-puppy", draw: () => shot("puppy") },
      { id: "f-bunny", draw: () => shot("bunny-plain") },
      { id: "f-badge", draw: () => shot("star") },
    ],
    rocket: [
      { id: "r-rocket", draw: () => shot("rocket") },
      { id: "r-moon", draw: () => shot("moon") },
      { id: "r-star", draw: () => shot("star") },
      { id: "r-flag", draw: () => shot("flag") },
      { id: "r-crystal", draw: () => shot("crystal") },
      { id: "r-earth", draw: () => shot("earth") },
    ],
    dino: [
      { id: "d-egg", draw: () => shot("egg") },
      { id: "d-long", draw: () => shot("dino-long") },
      { id: "d-orange", draw: () => shot("dino-orange") },
      { id: "d-leaf", draw: () => shot("leaf") },
      { id: "d-jeep", draw: () => shot("jeep") },
      { id: "d-print", draw: () => shot("footprint") },
    ],
    khmer: [
      { id: "k-burger", draw: () => shot("burger") },
      { id: "k-cow", draw: () => shot("cow") },
      { id: "k-apple", draw: () => shot("apple") },
      { id: "k-hello", draw: () => shot("hello") },
      { id: "k-duck", draw: () => shot("duck") },
      { id: "k-color", draw: () => shot("colors") },
    ],
    nursery: [
      { id: "n-school", draw: () => shot("pick-nursery") },
      { id: "n-teacher", draw: () => shot("teacher") },
      { id: "n-bag", draw: () => shot("pack") },
      { id: "n-book", draw: () => shot("book") },
      { id: "n-ball", draw: () => shot("ball") },
      { id: "n-blocks", draw: () => shot("blocks") },
    ],
    hero: [
      { id: "e-hero", draw: () => shot("hero-bunny") },
      { id: "e-cape", draw: () => shot("hero-cape") },
      { id: "e-mask", draw: () => shot("hero-mask") },
      { id: "e-puppy", draw: () => shot("puppy") },
      { id: "e-kitten", draw: () => shot("kitten") },
      { id: "e-star", draw: () => shot("star") },
    ],
  };

  const MILESTONES = [
    { at: 5, id: "sparkle", km: "ភ្លឺ", en: "Glow" },
    { id: "bunny", at: 10, km: "ទន្សាយ", en: "Bunny" },
    { at: 15, id: "balloons", km: "ប៉េងប៉ោង", en: "Balloons" },
    { at: 20, id: "rainbow", km: "ឥន្ទធនូ", en: "Rainbow" },
    { at: 25, id: "crown", km: "មកុដ", en: "Crown" },
    { at: 30, id: "parade", km: "មិត្ត", en: "Friends" },
  ];

  function empty() {
    return { earned: [] };
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && Array.isArray(saved.earned)) return saved;
    } catch (err) { /* start a fresh book */ }
    return empty();
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function findArt(id) {
    const base = String(id).replace(/-shiny-\d+$/, "");
    for (const list of Object.values(CATALOG)) {
      const hit = list.find((item) => item.id === base);
      if (hit) return hit;
    }
    return CATALOG.khmer[0];
  }

  function nextSticker(game) {
    const state = load();
    const owned = new Set(state.earned.map((item) => item.baseId || item.id));
    const pool = CATALOG[game] || CATALOG.khmer;
    const fresh = pool.find((item) => !owned.has(item.id));
    if (fresh) return { id: fresh.id, baseId: fresh.id, game, shiny: false, draw: fresh.draw };
    const base = pool[state.earned.filter((item) => item.game === game).length % pool.length];
    return { id: base.id + "-shiny-" + Date.now(), baseId: base.id, game, shiny: true, draw: base.draw };
  }

  function milestoneFor(count) {
    const named = MILESTONES.find((item) => item.at === count);
    if (named) return named;
    if (count > 30 && count % 5 === 0) {
      return { at: count, id: "sparkle", km: "ភ្លឺ", en: "Shiny" };
    }
    return null;
  }

  function stickerHtml(item, extra) {
    const art = findArt(item.baseId || item.id);
    return `<span class="album-sticker${item.shiny ? " shiny" : ""}${extra || ""}" data-id="${item.id}">${art.draw()}</span>`;
  }

  function playClip(pack, clip) {
    if (window.ToddlerSay && ToddlerSay.speakClip) {
      ToddlerSay.speakClip(clip);
      return;
    }
    const url = pack === "audio" ? ToddlerLang.audioUrl(clip) : ToddlerLang.voiceUrl(clip);
    const audio = new Audio(url);
    audio.play().catch(() => {});
  }

  function prizeClip(milestone) {
    if (!milestone) return "";
    if (milestone.en === "Shiny") return "say-shiny";
    if (milestone.id === "sparkle") return "say-glow";
    if (milestone.id === "parade") return "say-friends";
    return "say-" + milestone.id;
  }

  function nextPrize(count) {
    const named = MILESTONES.find((item) => item.at > count);
    if (named) return named;
    const at = Math.ceil((count + 1) / 5) * 5;
    return { at, id: "sparkle", km: "ភ្លឺ", en: "Shiny" };
  }

  function earnedPrizes(count) {
    const list = MILESTONES.filter((item) => count >= item.at);
    for (let at = 35; at <= count; at += 5) {
      list.push({ at, id: "sparkle", km: "ភ្លឺ", en: "Shiny" });
    }
    return list;
  }

  function showAward(sticker, milestone, opts) {
    const old = document.getElementById("stickerAward");
    if (old) old.remove();
    const layer = document.createElement("div");
    layer.id = "stickerAward";
    layer.className = "sticker-award";
    const en = ToddlerLang.isEn();
    layer.innerHTML = `
      <button class="sticker-award-card" type="button">
        <span class="sticker-award-pic${sticker.shiny ? " shiny" : ""}">${sticker.draw()}</span>
        <span class="sticker-award-text">${en ? "Sticker" : "ស្ទីគ័រ"}</span>
      </button>
    `;
    document.body.appendChild(layer);
    if (!opts || opts.sound !== false) playClip(opts && opts.pack, "sticker-new");
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      layer.remove();
      if (milestone) showMilestone(milestone, opts);
      else if (opts && opts.done) opts.done();
    };
    layer.querySelector(".sticker-award-card").addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      close();
    });
  }

  function showMilestone(milestone, opts) {
    const layer = document.createElement("div");
    layer.id = "stickerAward";
    layer.className = "sticker-award milestone";
    const en = ToddlerLang.isEn();
    layer.innerHTML = `
      <button class="sticker-award-card prize-card" type="button">
        <span class="prize-burst" aria-hidden="true"></span>
        <span class="sticker-award-pic surprise-${milestone.id}">${surpriseArt(milestone.id)}</span>
        <span class="sticker-award-text prize-name">${en ? milestone.en : milestone.km}</span>
        <span class="sticker-award-hint">${en ? "Prize" : "រង្វាន់"}</span>
      </button>
    `;
    document.body.appendChild(layer);
    if (!opts || opts.sound !== false) playClip(opts && opts.pack, prizeClip(milestone));
    let closed = false;
    layer.querySelector(".sticker-award-card").addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      if (closed) return;
      closed = true;
      layer.remove();
      if (opts && opts.done) opts.done();
    });
  }

  function surpriseArt(id) {
    if (id === "bunny") return pic("bunny-plain");
    if (id === "balloons") return pic("balloons");
    if (id === "rainbow") return pic("rainbow");
    if (id === "crown") return pic("crown");
    if (id === "parade") return pic("parade");
    return pic("sparkle");
  }

  function award(game, opts) {
    const state = load();
    const sticker = nextSticker(game);
    state.earned.push({ id: sticker.id, baseId: sticker.baseId, game, shiny: sticker.shiny });
    save(state);
    localStorage.setItem(FRESH, sticker.id);
    const begin = () => showAward(sticker, milestoneFor(state.earned.length), opts || {});
    if (window.ToddlerSay && ToddlerSay.after) ToddlerSay.after(begin);
    else begin();
    return sticker;
  }

  function paintHome() {
    const state = load();
    const count = state.earned.length;
    const fresh = localStorage.getItem(FRESH) || "";
    document.body.classList.remove("mile-5", "mile-10", "mile-15", "mile-20", "mile-25", "mile-30");
    MILESTONES.forEach((item) => {
      if (count >= item.at) document.body.classList.add("mile-" + item.at);
    });
    if (count >= 30) document.body.classList.add("mile-30");

    const shelf = document.getElementById("stickerShelf");
    if (!shelf) return;
    const en = ToddlerLang.isEn();
    const toward = count % 5;
    const groupStart = count - toward;
    const slots = [0, 1, 2, 3, 4].map((index) => {
      const item = state.earned[groupStart + index];
      if (!item) return `<span class="prize-slot"></span>`;
      return stickerHtml(item, item.id === fresh ? " fresh" : "");
    }).join("");
    const prize = nextPrize(count);
    const won = earnedPrizes(count);
    shelf.innerHTML = `
      <button class="sticker-book-btn" id="stickerBookBtn" type="button">
        <span class="sticker-book-title">${en ? "Stickers" : "ស្ទីគ័រ"}</span>
        <span class="sticker-count">${count}</span>
      </button>
      <div class="prize-track">
        <div class="prize-slots">${slots}</div>
        <button class="prize-btn next-prize" type="button" data-clip="${prizeClip(prize)}">
          <span class="prize-pic">${surpriseArt(prize.id)}</span>
          <span class="prize-name">${en ? prize.en : prize.km}</span>
          <span class="prize-label">${en ? "Prize" : "រង្វាន់"}</span>
        </button>
      </div>
      <div class="home-surprise" id="homeSurprise">${won.map((item) => `
        <button class="prize-btn won-prize" type="button" data-clip="${prizeClip(item)}">
          <span class="prize-pic">${surpriseArt(item.id)}</span>
          <span class="prize-name">${en ? item.en : item.km}</span>
        </button>
      `).join("")}</div>
    `;
    const bookBtn = document.getElementById("stickerBookBtn");
    bookBtn.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      openBook();
    });
    shelf.querySelectorAll(".prize-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        if (window.ToddlerSay && ToddlerSay.speakTap) ToddlerSay.speakTap(btn.dataset.clip);
        else playClip("voice", btn.dataset.clip);
      });
    });
    if (fresh) localStorage.removeItem(FRESH);
  }

  function openBook() {
    const state = load();
    const old = document.getElementById("stickerBook");
    if (old) old.remove();
    const layer = document.createElement("div");
    layer.id = "stickerBook";
    layer.className = "sticker-book";
    const en = ToddlerLang.isEn();
    layer.innerHTML = `
      <div class="sticker-book-card">
        <div class="sticker-book-head">${en ? "Stickers" : "ស្ទីគ័រ"} · ${state.earned.length}</div>
        <div class="sticker-book-grid">${state.earned.map((item) => stickerHtml(item)).join("") || `<span class="sticker-empty">${en ? "Stickers" : "ស្ទីគ័រ"}</span>`}</div>
        <button class="sticker-book-close" type="button">${en ? "Close" : "បិទ"}</button>
      </div>
    `;
    document.body.appendChild(layer);
    playClip("voice", "sticker-book");
    const close = () => layer.remove();
    layer.addEventListener("pointerdown", (event) => {
      if (event.target === layer || event.target.closest(".sticker-book-close")) {
        event.preventDefault();
        close();
      }
    });
  }

  window.ToddlerStickers = { award, paintHome, load, openBook };
})();
