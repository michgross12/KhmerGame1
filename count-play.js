// Number words for counting. Story games count only up to 5.
(function () {
  const NUMBERS = [
    { id: "one", km: "មួយ", en: "One", digit: "១" },
    { id: "two", km: "ពីរ", en: "Two", digit: "២" },
    { id: "three", km: "បី", en: "Three", digit: "៣" },
    { id: "four", km: "បួន", en: "Four", digit: "៤" },
    { id: "five", km: "ប្រាំ", en: "Five", digit: "៥" },
    { id: "six", km: "ប្រាំមួយ", en: "Six", digit: "៦" },
    { id: "seven", km: "ប្រាំពីរ", en: "Seven", digit: "៧" },
    { id: "eight", km: "ប្រាំបី", en: "Eight", digit: "៨" },
    { id: "nine", km: "ប្រាំបួន", en: "Nine", digit: "៩" },
    { id: "ten", km: "ដប់", en: "Ten", digit: "១០" },
    { id: "eleven", km: "ដប់មួយ", en: "Eleven", digit: "១១" },
    { id: "twelve", km: "ដប់ពីរ", en: "Twelve", digit: "១២" },
    { id: "thirteen", km: "ដប់បី", en: "Thirteen", digit: "១៣" },
    { id: "fourteen", km: "ដប់បួន", en: "Fourteen", digit: "១៤" },
    { id: "fifteen", km: "ដប់ប្រាំ", en: "Fifteen", digit: "១៥" },
    { id: "sixteen", km: "ដប់ប្រាំមួយ", en: "Sixteen", digit: "១៦" },
    { id: "seventeen", km: "ដប់ប្រាំពីរ", en: "Seventeen", digit: "១៧" },
    { id: "eighteen", km: "ដប់ប្រាំបី", en: "Eighteen", digit: "១៨" },
    { id: "nineteen", km: "ដប់ប្រាំបួន", en: "Nineteen", digit: "១៩" },
    { id: "twenty", km: "ម្ភៃ", en: "Twenty", digit: "២០" },
  ];

  function play(opts) {
    const host = opts.host;
    const target = 1 + Math.floor(Math.random() * 20);
    const number = NUMBERS[target - 1];
    let counted = 0;
    const en = ToddlerLang.isEn();
    host.innerHTML = `
      <div class="count-lesson">
        <button class="count-lesson-prompt" id="countHear" type="button">
          <span class="count-lesson-digit">${en ? number.en : number.digit}</span>
          <span class="count-lesson-word">${en ? number.en : number.km}</span>
        </button>
        <div class="count-lesson-grid" id="countGrid"></div>
        <div class="count-lesson-basket" id="countBasket">
          <span>${en ? "Count" : "រាប់"}</span>
          <strong id="countNow">0</strong>
        </div>
      </div>
    `;
    const grid = host.querySelector("#countGrid");
    for (let i = 0; i < target; i += 1) {
      const btn = document.createElement("button");
      btn.className = "count-lesson-item";
      btn.type = "button";
      btn.innerHTML = pic(opts.art || "star");
      btn.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (window.ToddlerFlow && ToddlerFlow.locked()) return;
        event.preventDefault();
        if (btn.classList.contains("counted")) return;
        btn.classList.add("counted");
        counted += 1;
        host.querySelector("#countNow").textContent = String(counted);
        if (opts.speak) opts.speak(NUMBERS[counted - 1].id);
        if (opts.playHappy && counted === target) opts.playHappy();
        if (window.ToddlerFun) ToddlerFun.star();
        if (counted === target) {
          if (window.ToddlerFlow) ToddlerFlow.wait(() => opts.done && opts.done(), 900);
          else if (window.ToddlerSay && ToddlerSay.later) ToddlerSay.later(() => opts.done && opts.done(), 900);
          else setTimeout(() => opts.done && opts.done(), 900);
        }
      });
      grid.appendChild(btn);
    }
    host.querySelector("#countHear").addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (window.ToddlerFlow && ToddlerFlow.locked()) return;
      event.preventDefault();
      if (opts.speak) opts.speak(number.id);
    });
    if (opts.speak) opts.speak(number.id);
  }

  function word(n) {
    if (n < 1 || n > 5) return "";
    return NUMBERS[n - 1].id;
  }

  window.ToddlerCount = { play, NUMBERS, word };
})();
