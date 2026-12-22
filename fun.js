// Happy taps bounce and giggle. A wrong tap does a silly spin. Five stars make a short party.
(function () {
  const NEED = 5;
  const GAGS = ["art/bunny-plain.jpg", "art/puppy.jpg", "art/kitten.jpg", "art/duck.jpg", "art/frog.jpg"];
  let count = 0;
  let jar = null;
  let lastTap = null;
  let lastX = 0;
  let lastY = 0;
  let audioCtx = null;

  function soundOk() {
    return !window.ToddlerLang || ToddlerLang.isSoundOn();
  }

  function ctx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, dur, type, gain, when) {
    if (!soundOk()) return;
    const audio = ctx();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.value = gain;
    osc.connect(amp);
    amp.connect(audio.destination);
    const start = audio.currentTime + (when || 0);
    osc.start(start);
    osc.stop(start + dur);
  }

  function giggle() {
    tone(620, 0.08, "sine", 0.07, 0);
    tone(780, 0.08, "sine", 0.07, 0.09);
    tone(540, 0.1, "triangle", 0.06, 0.18);
    tone(860, 0.12, "sine", 0.05, 0.28);
  }

  function raspberry() {
    tone(180, 0.12, "sawtooth", 0.04, 0);
    tone(140, 0.16, "sawtooth", 0.035, 0.1);
  }

  function ensure() {
    if (jar) return jar;
    jar = document.createElement("div");
    jar.id = "starJar";
    jar.className = "star-jar";
    jar.setAttribute("aria-hidden", "true");
    jar.innerHTML = `<div class="star-jar-dots"></div>`;
    document.body.appendChild(jar);
    paint();
    return jar;
  }

  function paint() {
    if (!jar) return;
    jar.querySelector(".star-jar-dots").innerHTML = Array.from({ length: NEED }, (_, index) => (
      `<span class="${index < count ? "on" : ""}">★</span>`
    )).join("");
  }

  function party() {
    const layer = document.createElement("div");
    layer.className = "star-party";
    layer.innerHTML = `
      <div class="star-party-card">
        <img src="art/bunny-plain.jpg" alt="">
        <span>★ ★ ★</span>
      </div>
    `;
    document.body.appendChild(layer);
    giggle();
    setTimeout(() => layer.remove(), 1500);
  }

  function popFace(kind) {
    const face = document.createElement("div");
    face.className = "fun-pop " + kind;
    face.style.left = lastX + "px";
    face.style.top = lastY + "px";
    face.innerHTML = `<img src="${GAGS[Math.floor(Math.random() * GAGS.length)]}" alt="">`;
    document.body.appendChild(face);
    setTimeout(() => face.remove(), 700);
  }

  function yay() {
    const gate = document.getElementById("startGate");
    if (gate && !gate.classList.contains("gone")) return;
    giggle();
    popFace("yay");
    const art = document.querySelector("#stage .hero-art, #stage .hero-stage, #stage .patient-art");
    if (art) {
      art.classList.remove("fun-yay");
      void art.offsetWidth;
      art.classList.add("fun-yay");
    }
    if (count > 0 && count % 3 === 0) peek();
  }

  function oops() {
    raspberry();
    popFace("oops");
    if (!lastTap) return;
    lastTap.classList.remove("fun-oops");
    void lastTap.offsetWidth;
    lastTap.classList.add("fun-oops");
    setTimeout(() => lastTap && lastTap.classList.remove("fun-oops"), 520);
  }

  function peek() {
    if (document.querySelector(".fun-peek")) return;
    const peekEl = document.createElement("div");
    peekEl.className = "fun-peek";
    peekEl.innerHTML = `<img src="art/bunny-plain.jpg" alt="">`;
    document.body.appendChild(peekEl);
    giggle();
    setTimeout(() => peekEl.remove(), 1100);
  }

  function star() {
    const gate = document.getElementById("startGate");
    if (gate && !gate.classList.contains("gone")) return;
    if (document.getElementById("introLayer")) return;
    ensure();
    count += 1;
    paint();
    jar.classList.remove("pop");
    void jar.offsetWidth;
    jar.classList.add("pop");
    if (count >= NEED) {
      count = 0;
      party();
      paint();
    }
  }

  function addHomePal() {
    if (!document.querySelector(".picker") || document.getElementById("homePal")) return;
    const pal = document.createElement("button");
    pal.id = "homePal";
    pal.className = "home-pal";
    pal.type = "button";
    pal.setAttribute("aria-label", "Bunny");
    pal.innerHTML = `<img src="art/bunny-plain.jpg" alt="">`;
    document.body.appendChild(pal);
    pal.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      pal.classList.remove("hide");
      void pal.offsetWidth;
      pal.classList.add("boing");
      giggle();
      setTimeout(() => pal.classList.remove("boing"), 500);
    });
  }

  document.addEventListener("pointerdown", (event) => {
    lastX = event.clientX;
    lastY = event.clientY;
    lastTap = event.target.closest("button, .pick-card, .hero-stage, .egg-btn, .tool-btn");
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addHomePal);
  } else {
    addHomePal();
  }

  window.ToddlerFun = { star, yay, oops, giggle };
})();
