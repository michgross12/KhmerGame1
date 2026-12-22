// Color words used inside the stories.
(function () {
  const COLORS = [
    { id: "red", km: "ក្រហម", en: "Red", hex: "#ff5a5a" },
    { id: "yellow", km: "លឿង", en: "Yellow", hex: "#ffd54a" },
    { id: "blue", km: "ខៀវ", en: "Blue", hex: "#4aa3ff" },
    { id: "green", km: "បៃតង", en: "Green", hex: "#5ad36a" },
    { id: "purple", km: "ស្វាយ", en: "Purple", hex: "#b07cff" },
  ];

  function shuffle(list) {
    return list
      .map((item) => ({ item, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map((entry) => entry.item);
  }

  function play(opts) {
    const host = opts.host;
    const rounds = opts.rounds || 3;
    let wins = 0;
    let target = COLORS[0];
    const en = ToddlerLang.isEn();

    function paint() {
      target = COLORS[Math.floor(Math.random() * COLORS.length)];
      host.innerHTML = `
        <div class="color-lesson">
          <button class="color-lesson-prompt" id="colorHear" type="button">
            <span class="color-lesson-blob" style="background:${target.hex}"></span>
            <span class="color-lesson-word">${en ? target.en : target.km}</span>
          </button>
          <div class="color-lesson-row" id="colorRow"></div>
        </div>
      `;
      const row = host.querySelector("#colorRow");
      shuffle(COLORS).forEach((color) => {
        const btn = document.createElement("button");
        btn.className = "color-lesson-choice";
        btn.type = "button";
        btn.style.background = color.hex;
        btn.setAttribute("aria-label", en ? color.en : color.km);
        btn.addEventListener("pointerdown", (event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          if (window.ToddlerFlow && ToddlerFlow.locked()) return;
          event.preventDefault();
          if (opts.speak) opts.speak(color.id);
          if (color.id !== target.id) {
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            if (window.ToddlerFun) ToddlerFun.oops();
            return;
          }
          wins += 1;
          if (opts.playHappy) opts.playHappy();
          if (window.ToddlerFun) ToddlerFun.star();
          if (wins >= rounds) {
            if (window.ToddlerFlow) ToddlerFlow.wait(() => opts.done && opts.done(), 700);
            else if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(() => opts.done && opts.done(), 700);
            else setTimeout(() => opts.done && opts.done(), 700);
            return;
          }
          if (window.ToddlerFlow) ToddlerFlow.wait(paint, 700);
          else if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(paint, 700);
          else setTimeout(paint, 700);
        });
        row.appendChild(btn);
      });
      host.querySelector("#colorHear").addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (window.ToddlerFlow && ToddlerFlow.locked()) return;
        event.preventDefault();
        if (opts.speak) opts.speak(target.id);
      });
      if (opts.speak) opts.speak(target.id);
    }

    paint();
  }

  const HEX = {
    "#ff5a5a": "red",
    "#ff5a6a": "red",
    "#ffd54a": "yellow",
    "#4aa3ff": "blue",
    "#7ad0ff": "blue",
    "#5ad36a": "green",
    "#5cbc4a": "green",
    "#8be07a": "green",
    "#b07cff": "purple",
    "#c9a0ff": "purple",
  };

  function idForHex(hex) {
    return HEX[String(hex || "").toLowerCase()] || "";
  }

  window.ToddlerColor = { play, COLORS, idForHex };
})();
