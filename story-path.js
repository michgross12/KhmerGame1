// Picture trail for the story, plus a short party shower. No reading is required.
(function () {
  const PIC = {
    truck: pic("fire-truck"),
    door: pic("doors"),
    heart: pic("heart"),
    drop: pic("drop"),
    coat: pic("coat"),
    bed: pic("hospital"),
    star: pic("star"),
    tree: pic("tree"),
    gift: pic("gift"),
    cookie: pic("cookie"),
    sleigh: pic("sleigh"),
    hat: pic("fire-hat"),
    hose: pic("hose"),
    ladder: pic("ladder"),
    blanket: pic("blanket"),
    cup: pic("cup"),
    helmet: pic("bunny-helmet"),
    fuel: pic("fuel"),
    rocket: pic("rocket"),
    moon: pic("moon"),
    crystal: pic("crystal"),
    wave: pic("hello"),
    jeep: pic("jeep"),
    egg: pic("egg"),
    leaf: pic("leaf"),
    dino: pic("dino-long"),
    food: pic("burger"),
    farm: pic("cow"),
    count: pic("apple"),
    words: pic("hello"),
    colors: pic("colors"),
  };

  const PATHS = {
    hospital: ["truck", "door", "heart", "drop", "coat", "bed", "star"],
    christmas: ["tree", "star", "gift", "cookie", "sleigh", "star"],
    fire: ["hat", "truck", "hose", "ladder", "blanket", "cup", "star"],
    rocket: ["helmet", "fuel", "rocket", "star", "moon", "crystal", "wave"],
    dino: ["hat", "jeep", "egg", "leaf", "cup", "dino", "heart"],
    khmer: ["food", "farm", "count", "words", "colors"],
  };

  const AT = {
    hospital: { drive: 0, lobby: 1, checkup: 2, wash: 3, coat: 4, waiting: 5, exam: 5, party: 6 },
    christmas: { tree: 0, star: 1, wrap: 2, treats: 3, sleigh: 4, party: 5 },
    fire: { gear: 0, drive: 1, hose: 2, rescue: 3, blanket: 4, water: 5, party: 6 },
    rocket: { gear: 0, fuel: 1, count: 2, space: 3, moon: 4, wave: 6, party: 6 },
    dino: { gear: 0, drive: 1, dig: 2, hatch: 2, feed: 3, water: 4, play: 5, hug: 5, party: 6 },
    khmer: { food: 0, cook: 0, animals: 1, count: 2, words: 3, colors: 4, home: -1 },
  };

  function bar() {
    let el = document.getElementById("storyPath");
    if (el) return el;
    const stage = document.getElementById("stage");
    if (!stage) return null;
    el = document.createElement("div");
    el.id = "storyPath";
    el.className = "story-path hidden";
    stage.parentNode.insertBefore(el, stage);
    return el;
  }

  function show(game, screen, moonStep) {
    const el = bar();
    if (!el) return;
    const path = PATHS[game];
    let index = AT[game] ? AT[game][screen] : -1;
    if (game === "rocket" && screen === "moon" && typeof moonStep === "number") index = moonStep;
    if (!path || index == null || index < 0) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    el.innerHTML = path.map((key, i) => {
      const state = i < index ? " done" : i === index ? " now" : "";
      return `<span class="story-bead${state}">${PIC[key] || PIC.star}</span>`;
    }).join("");
  }

  function hide() {
    const el = document.getElementById("storyPath");
    if (el) el.classList.add("hidden");
  }

  function confetti(host) {
    if (!host) return;
    const colors = ["#ff5a6a", "#ffd54a", "#7ad0ff", "#8be07a", "#ff8ab5", "#ffb15a"];
    for (let i = 0; i < 28; i += 1) {
      const bit = document.createElement("div");
      bit.className = "party-bit";
      bit.style.left = Math.round(Math.random() * 100) + "%";
      bit.style.top = "-20px";
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (Math.random() * 0.4) + "s";
      host.appendChild(bit);
      setTimeout(() => bit.remove(), 2000);
    }
  }

  function paintStart() {
    const game = document.body.dataset.game;
    const gate = document.getElementById("startGate");
    if (!game || !gate || gate.querySelector(".start-story") || !PATHS[game]) return;
    const row = document.createElement("div");
    row.className = "start-story";
    row.innerHTML = PATHS[game].slice(0, 4).map((key) => `<span>${PIC[key] || PIC.star}</span>`).join("");
    gate.appendChild(row);
  }

  window.ToddlerStory = { show, hide, confetti };
  paintStart();
})();
