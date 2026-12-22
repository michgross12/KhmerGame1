// Khmer is the language every time the games open.
// English stays locked until a grown-up enters the settings PIN.
(function () {
  const OLD_KEY = "toddlerLang";
  const SESSION_KEY = "toddlerLangSession";
  const HINTS_KEY = "toddlerHints";
  const PIN = "2182";

  try { localStorage.removeItem(OLD_KEY); } catch (err) { /* private mode */ }

  function getLang() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "en" ? "en" : "km";
    } catch (err) {
      return "km";
    }
  }

  function isEn() {
    return getLang() === "en";
  }

  function t(km, en) {
    return isEn() ? en : km;
  }

  function voiceUrl(clip) {
    return (isEn() ? "voice/en/" : "voice/") + clip + ".mp3";
  }

  function audioUrl(clip) {
    return (isEn() ? "audio/en/" : "audio/") + clip + ".mp3";
  }

  function setLang(next) {
    try {
      if (next === "en") sessionStorage.setItem(SESSION_KEY, "en");
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (err) { /* stay on the current page language */ }
  }

  function settingsLabel() {
    return "Settings";
  }

  function isSoundOn() {
    return !soundControl || soundControl.isOn();
  }

  function applyDocumentLang() {
    document.documentElement.lang = isEn() ? "en" : "km";
  }

  function closeSettings() {
    const old = document.getElementById("settingsLayer");
    if (old) old.remove();
  }

  let soundControl = null;

  function setSoundControl(control) {
    soundControl = control;
  }

  function soundMarkup() {
    if (!soundControl) return "";
    return `<button class="settings-sound" type="button">${soundControl.isOn() ? "Sound on" : "Sound off"}</button>`;
  }

  function hintsOn() {
    try {
      return localStorage.getItem(HINTS_KEY) === "on";
    } catch (err) {
      return false;
    }
  }

  function applyHints() {
    if (!document.body) return;
    document.body.classList.toggle("hints-on", hintsOn());
  }

  function setHints(on) {
    try {
      if (on) localStorage.setItem(HINTS_KEY, "on");
      else localStorage.removeItem(HINTS_KEY);
    } catch (err) { /* keep the current page */ }
    applyHints();
  }

  function hintsMarkup() {
    return `<button class="settings-hints" type="button">${hintsOn() ? "Hints on" : "Hints off"}</button>`;
  }

  function openSettings() {
    closeSettings();
    const layer = document.createElement("div");
    layer.id = "settingsLayer";
    layer.className = "settings-layer";
    let entered = "";
    let unlocked = false;
    let confirmingClear = false;

    function clearSavedGame() {
      const keys = [
        "toddlerStickers",
        "toddlerStickerFresh",
        "hospitalStickers",
        "xmasOrnaments",
        "fireRescued",
        "rocketMoonRocks",
        "dinoNestBook",
        "khmerStars",
        "toddlerWordsHeard",
      ];
      keys.forEach((key) => {
        try { localStorage.removeItem(key); } catch (err) { /* private mode */ }
      });
      location.href = "play.html";
    }

    function paint() {
      if (!unlocked) {
        layer.innerHTML = `
          <div class="settings-card">
            <div class="settings-title">Parent settings</div>
            ${soundMarkup()}
            ${hintsMarkup()}
            <div class="settings-hint">Enter the PIN to change language or clear stickers</div>
            <div class="settings-dots">${[0, 1, 2, 3].map((i) => `<span class="${i < entered.length ? "on" : ""}"></span>`).join("")}</div>
            <div class="settings-pad">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "OK"].map((key) => `<button type="button" data-key="${key}">${key}</button>`).join("")}
            </div>
            <button class="settings-close" type="button">Close</button>
          </div>
        `;
      } else if (confirmingClear) {
        layer.innerHTML = `
          <div class="settings-card">
            <div class="settings-title">Clear stickers?</div>
            <div class="settings-hint">This clears the sticker book and the saved collections.</div>
            <button class="settings-refresh" type="button">Yes, clear them</button>
            <button class="settings-keep" type="button">No, keep them</button>
          </div>
        `;
      } else {
        layer.innerHTML = `
          <div class="settings-card">
            <div class="settings-title">Language</div>
            ${soundMarkup()}
            ${hintsMarkup()}
            <div class="settings-hint">Khmer is the language each time the games open.</div>
            <button class="settings-lang" type="button" data-lang="km">Khmer</button>
            <button class="settings-lang" type="button" data-lang="en">English</button>
            <button class="settings-refresh" type="button">Clear stickers</button>
            <button class="settings-close" type="button">Close</button>
          </div>
        `;
      }
      bind();
    }

    function bind() {
      layer.querySelectorAll("[data-key]").forEach((btn) => {
        btn.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          const key = btn.dataset.key;
          if (key === "C") entered = "";
          else if (key === "OK") {
            if (entered === PIN) unlocked = true;
            else {
              entered = "";
              layer.querySelector(".settings-card").classList.add("shake");
            }
          } else if (entered.length < 4) entered += key;
          paint();
        });
      });
      layer.querySelectorAll("[data-lang]").forEach((btn) => {
        btn.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          setLang(btn.dataset.lang);
          location.reload();
        });
      });
      const sound = layer.querySelector(".settings-sound");
      if (sound) {
        sound.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          soundControl.toggle();
          paint();
        });
      }
      const hints = layer.querySelector(".settings-hints");
      if (hints) {
        hints.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          setHints(!hintsOn());
          paint();
        });
      }
      const refresh = layer.querySelector(".settings-refresh");
      if (refresh) {
        refresh.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          if (confirmingClear) clearSavedGame();
          else {
            confirmingClear = true;
            paint();
          }
        });
      }
      const keep = layer.querySelector(".settings-keep");
      if (keep) {
        keep.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          confirmingClear = false;
          paint();
        });
      }
      const close = layer.querySelector(".settings-close");
      if (close) {
        close.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          closeSettings();
        });
      }
    }

    document.body.appendChild(layer);
    paint();
  }

  window.ToddlerLang = {
    getLang,
    isEn,
    t,
    voiceUrl,
    audioUrl,
    setLang,
    settingsLabel,
    isSoundOn,
    hintsOn,
    openSettings,
    setSoundControl,
    applyDocumentLang,
  };

  applyDocumentLang();
  applyHints();

  // Settings answers a right click only, so a tap from the child does nothing.
  const settingsBtn = document.getElementById("settingsBtn");
  if (settingsBtn) {
    let passingRightClick = false;
    let rightClick = false;
    settingsBtn.addEventListener("pointerdown", (event) => {
      if (passingRightClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      rightClick = event.pointerType === "mouse" && event.button === 2;
    }, true);
    settingsBtn.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!rightClick) return;
      rightClick = false;
      passingRightClick = true;
      settingsBtn.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        pointerType: "mouse",
        button: 0,
      }));
      passingRightClick = false;
    });
    settingsBtn.addEventListener("click", (event) => {
      event.preventDefault();
    });
  }
})();
