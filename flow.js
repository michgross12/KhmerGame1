// Extra taps wait. Only one next step can be waiting, and a restart cancels it.
(function () {
  let locked = false;
  let token = 0;
  let timer = 0;

  function hold() {
    locked = true;
  }

  function free() {
    locked = false;
  }

  function cancel() {
    token += 1;
    locked = false;
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
  }

  function wait(fn, ms) {
    token += 1;
    const mine = token;
    hold();
    if (timer) clearTimeout(timer);
    const run = () => {
      timer = 0;
      if (mine !== token) return;
      const go = () => {
        if (mine !== token) return;
        try {
          fn();
        } finally {
          if (mine === token) free();
        }
      };
      if (window.ToddlerSay && ToddlerSay.after) ToddlerSay.after(go);
      else go();
    };
    timer = setTimeout(run, ms || 0);
    return timer;
  }

  document.addEventListener("pointerdown", (event) => {
    if (!locked) return;
    if (event.target.closest("#settingsBtn, #settingsLayer, .settings-layer, .games-link, #homeBtn, .video-skip")) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  window.ToddlerFlow = { hold, free, locked: () => locked, wait, cancel };
})();
