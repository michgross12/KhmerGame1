// Every subgame starts with hello. When it finishes, it says goodbye and goes home.
(function () {
  function card(art, km, en, buttonText) {
    const layer = document.createElement("div");
    layer.id = "introLayer";
    layer.className = "intro-layer";
    const english = ToddlerLang.isEn();
    layer.innerHTML = `
      <div class="intro-card">
        <button class="intro-pic" id="introPic" type="button">
          <img src="art/${art}.jpg" alt="" draggable="false">
        </button>
        <div class="intro-km">${english ? en : km}</div>
        ${buttonText ? `<button class="intro-next" id="introNext" type="button">${buttonText}</button>` : ""}
      </div>
    `;
    document.body.appendChild(layer);
    return layer;
  }

  function start(opts) {
    const english = ToddlerLang.isEn();
    const layer = card("hello", "សួស្តី", "Hello", english ? "Play" : "លេង");
    ToddlerVocab.show("hello");
    opts.play("intro-hello");
    let started = false;
    layer.querySelector("#introPic").addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (started) return;
      const pic = layer.querySelector("#introPic");
      pic.classList.remove("fun-yay");
      void pic.offsetWidth;
      pic.classList.add("fun-yay");
      if (window.ToddlerFun) ToddlerFun.giggle();
      if (window.ToddlerSay && ToddlerSay.speakTap) ToddlerSay.speakTap("intro-hello");
      else opts.play("intro-hello");
    });
    layer.querySelector("#introNext").addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (started) return;
      started = true;
      if (window.ToddlerFlow) ToddlerFlow.hold();
      const go = () => {
        layer.remove();
        if (window.ToddlerFlow) ToddlerFlow.free();
        opts.done();
      };
      if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(go, 550);
      else setTimeout(go, 550);
    });
  }

  function bye(play) {
    const layer = card("bye", "លាហើយ", "Bye");
    ToddlerVocab.show("bye");
    if (play) play("intro-bye");
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      const goHome = () => { location.href = "play.html"; };
      if (window.ToddlerSay && ToddlerSay.after) ToddlerSay.after(goHome);
      else goHome();
    };
    layer.querySelector("#introPic").addEventListener("pointerdown", (event) => {
      event.preventDefault();
      leave();
    });
    if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(leave, 2400);
    else setTimeout(leave, 2400);
  }

  window.ToddlerIntro = { start, bye };
})();
