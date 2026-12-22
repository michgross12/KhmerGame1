// Each happy tap drops a star in the jar. Five stars make a little party, then the jar starts again.
(function () {
  const NEED = 5;
  let count = 0;
  let jar = null;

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
    layer.innerHTML = `<div class="star-party-card">★ ★ ★</div>`;
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1400);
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

  window.ToddlerFun = { star };
})();
