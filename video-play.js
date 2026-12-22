// Story videos pause partway. A tap on the glowing thing lets the rest of the video play.
(function () {
  const BEATS = {
    "drive-to-hospital.mp4": { at: 0.8, x: 32, y: 50, clip: "video-tap-car", km: "ឡាន", en: "Car" },
    "arrive-hospital.mp4": { at: 0.8, x: 32, y: 52, clip: "video-tap-car", km: "ឡាន", en: "Car" },
    "meet-doctor.mp4": { at: 0.8, x: 50, y: 42, clip: "video-tap-doctor", km: "គ្រូពេទ្យ", en: "Doctor" },
    "wash-hands.mp4": { at: 0.8, x: 48, y: 62, clip: "video-tap-hands", km: "ដៃ", en: "Hands" },
    "doctor-coat.mp4": { at: 0.8, x: 50, y: 46, clip: "video-tap-doctor", km: "គ្រូពេទ្យ", en: "Doctor" },
    "exam-room.mp4": { at: 0.8, x: 74, y: 46, clip: "video-tap-doctor", km: "គ្រូពេទ្យ", en: "Doctor" },
    "bandage-arm.mp4": { at: 0.8, x: 48, y: 50, clip: "video-tap-bandage", km: "បង់រុំ", en: "Bandage" },
    "patient-better.mp4": { at: 0.8, x: 28, y: 52, clip: "video-tap-bear", km: "ខ្លាឃ្មុំ", en: "Bear" },
    "all-better.mp4": { at: 0.8, x: 22, y: 52, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "goodbye-wave.mp4": { at: 0.8, x: 22, y: 55, clip: "video-tap-bear", km: "ខ្លាឃ្មុំ", en: "Bear" },
    "christmas-morning.mp4": { at: 0.8, x: 42, y: 42, clip: "video-tap-window", km: "បង្អួច", en: "Window" },
    "tree-lights.mp4": { at: 0.8, x: 46, y: 48, clip: "video-tap-tree", km: "ដើមឈើ", en: "Tree" },
    "wrap-presents.mp4": { at: 0.8, x: 58, y: 62, clip: "video-tap-present", km: "អំណោយ", en: "Present" },
    "santa-sleigh.mp4": { at: 0.8, x: 50, y: 48, clip: "video-tap-sleigh", km: "រទេះ", en: "Sleigh" },
    "deliver-gifts.mp4": { at: 0.8, x: 58, y: 56, clip: "video-tap-present", km: "អំណោយ", en: "Present" },
    "christmas-party.mp4": { at: 0.8, x: 22, y: 50, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "fire-station.mp4": { at: 0.8, x: 80, y: 54, clip: "video-tap-fire-engine", km: "ឡានទឹក", en: "Fire" },
    "fire-drive.mp4": { at: 0.75, x: 42, y: 50, clip: "video-tap-fire-engine", km: "ឡានទឹក", en: "Fire" },
    "fire-hose.mp4": { at: 0.7, x: 34, y: 52, clip: "video-tap-hose", km: "ទុយោ", en: "Hose" },
    "fire-rescue.mp4": { at: 0.8, x: 30, y: 36, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "fire-safe.mp4": { at: 0.8, x: 42, y: 52, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "fire-party.mp4": { at: 0.8, x: 50, y: 46, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "rocket-ready.mp4": { at: 0.8, x: 42, y: 48, clip: "video-tap-rocket", km: "រ៉ុក្កែត", en: "Rocket" },
    "rocket-launch.mp4": { at: 0.7, x: 50, y: 46, clip: "video-tap-rocket", km: "រ៉ុក្កែត", en: "Rocket" },
    "rocket-space.mp4": { at: 0.8, x: 62, y: 48, clip: "video-tap-rocket", km: "រ៉ុក្កែត", en: "Rocket" },
    "rocket-moon.mp4": { at: 0.8, x: 50, y: 48, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "rocket-home.mp4": { at: 0.8, x: 78, y: 36, clip: "video-tap-rocket", km: "រ៉ុក្កែត", en: "Rocket" },
    "farm-home.mp4": { at: 0.8, x: 22, y: 48, clip: "video-tap-cow", km: "គោ", en: "Cow" },
    "dino-valley.mp4": { at: 0.8, x: 32, y: 46, clip: "video-tap-dinosaur", km: "ដាយណូស័រ", en: "Dinosaur" },
    "dino-drive.mp4": { at: 0.8, x: 28, y: 52, clip: "video-tap-car", km: "ឡាន", en: "Car" },
    "dino-dig.mp4": { at: 0.8, x: 32, y: 55, clip: "video-tap-egg", km: "ពង", en: "Egg" },
    "dino-hatch.mp4": { at: 0.7, x: 50, y: 52, clip: "video-tap-egg", km: "ពង", en: "Egg" },
    "dino-feed.mp4": { at: 0.8, x: 50, y: 48, clip: "video-tap-dinosaur", km: "ដាយណូស័រ", en: "Dinosaur" },
    "dino-party.mp4": { at: 0.8, x: 50, y: 52, clip: "video-tap-dinosaur", km: "ដាយណូស័រ", en: "Dinosaur" },
    "nursery-hello.mp4": { at: 0.8, x: 50, y: 42, clip: "video-tap-teacher", km: "គ្រូ", en: "Teacher" },
    "nursery-arrive.mp4": { at: 0.8, x: 34, y: 48, clip: "video-tap-school", km: "សាលា", en: "School" },
    "nursery-play.mp4": { at: 0.8, x: 48, y: 62, clip: "video-tap-ball", km: "បាល់", en: "Ball" },
    "nursery-snack.mp4": { at: 0.8, x: 42, y: 58, clip: "video-tap-apple", km: "ផ្លែប៉ោម", en: "Apple" },
    "nursery-bye.mp4": { at: 0.8, x: 38, y: 46, clip: "video-tap-teacher", km: "គ្រូ", en: "Teacher" },
    "hero-ready.mp4": { at: 0.8, x: 28, y: 50, clip: "video-tap-cape", km: "អាវគ្រប", en: "Cape" },
    "hero-fly.mp4": { at: 0.8, x: 52, y: 40, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
    "hero-puppy.mp4": { at: 0.8, x: 68, y: 55, clip: "video-tap-dog", km: "ឆ្កែ", en: "Dog" },
    "hero-kitten.mp4": { at: 0.8, x: 32, y: 52, clip: "video-tap-cat", km: "ឆ្មា", en: "Cat" },
    "hero-wave.mp4": { at: 0.8, x: 42, y: 46, clip: "video-tap-bunny", km: "ទន្សាយ", en: "Bunny" },
  };

  let active = null;

  function fileName(src) {
    return String(src).split("/").pop();
  }

  function contentBox(video) {
    const box = video.getBoundingClientRect();
    const vw = video.videoWidth || 16;
    const vh = video.videoHeight || 9;
    const videoRatio = vw / vh;
    const boxRatio = box.width / Math.max(1, box.height);
    const contain = (getComputedStyle(video).objectFit || "cover") === "contain";
    const fitWidth = contain ? boxRatio <= videoRatio : boxRatio > videoRatio;
    if (fitWidth) {
      const height = box.width / videoRatio;
      return { left: box.left, top: box.top + (box.height - height) / 2, width: box.width, height };
    }
    const width = box.height * videoRatio;
    return { left: box.left + (box.width - width) / 2, top: box.top, width, height: box.height };
  }

  function placeHotspot(btn, wrap, video, beat) {
    const content = contentBox(video);
    const wrapBox = wrap.getBoundingClientRect();
    const pad = Math.min(wrapBox.width, wrapBox.height) * 0.14 + 8;
    let x = content.left - wrapBox.left + content.width * beat.x / 100;
    let y = content.top - wrapBox.top + content.height * beat.y / 100;
    x = Math.min(wrapBox.width - pad, Math.max(pad, x));
    y = Math.min(wrapBox.height - pad, Math.max(pad, y));
    btn.style.left = x + "px";
    btn.style.top = y + "px";
  }

  function burst(host, clientX, clientY, color) {
    const box = host.getBoundingClientRect();
    const x = clientX - box.left;
    const y = clientY - box.top;
    for (let i = 0; i < 10; i += 1) {
      const spark = document.createElement("div");
      spark.className = "video-burst";
      spark.style.left = x + "px";
      spark.style.top = y + "px";
      spark.style.background = color || "#ffe27a";
      spark.style.setProperty("--dx", Math.round(Math.random() * 140 - 70) + "px");
      spark.style.setProperty("--dy", Math.round(Math.random() * 140 - 70) + "px");
      host.appendChild(spark);
      setTimeout(() => spark.remove(), 600);
    }
  }

  function stop(wrap) {
    if (!wrap) return;
    wrap.stopped = true;
    if (wrap.placeWaitingHotspot) {
      window.removeEventListener("resize", wrap.placeWaitingHotspot);
      wrap.placeWaitingHotspot = null;
    }
    const video = wrap.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    wrap.remove();
    if (active === wrap) active = null;
  }

  function play(opts) {
    stop(active);
    const wrap = document.createElement("div");
    wrap.className = opts.className || "scene-video";
    const beat = BEATS[fileName(opts.src)] || { at: 0.8, x: 50, y: 50, clip: "video-tap-car", km: "ឡាន", en: "Car" };
    const tapText = (window.ToddlerLang && ToddlerLang.t(beat.km, beat.en)) || beat.en;
    wrap.innerHTML = `
      <video src="${opts.src}" playsinline muted></video>
      ${opts.caption ? `<span class="video-caption">${opts.caption}</span>` : ""}
      <div class="video-tap hidden">${tapText}</div>
      <button class="video-skip" type="button">${opts.skipText || "Skip"}</button>
    `;
    opts.host.appendChild(wrap);
    active = wrap;

    const video = wrap.querySelector("video");
    const tapPrompt = wrap.querySelector(".video-tap");
    let finished = false;
    let waiting = false;
    let resumed = false;
    let tapped = false;
    const placeWaitingHotspot = () => {
      const hot = wrap.querySelector(".video-hotspot");
      if (hot) placeHotspot(hot, wrap, video, beat);
    };
    wrap.placeWaitingHotspot = placeWaitingHotspot;
    window.addEventListener("resize", placeWaitingHotspot);

    const finish = () => {
      if (finished || wrap.stopped) return;
      finished = true;
      window.removeEventListener("resize", placeWaitingHotspot);
      stop(wrap);
      opts.next();
    };

    const startPlay = () => {
      video.play().catch(() => {
        if (wrap.stopped || finished) return;
        finish();
      });
    };

    const resumeStory = () => {
      if (finished || !waiting) return;
      waiting = false;
      resumed = true;
      wrap.classList.remove("waiting");
      tapPrompt.classList.add("hidden");
      const hot = wrap.querySelector(".video-hotspot");
      if (hot) hot.remove();
      startPlay();
    };

    const showBeat = () => {
      if (finished || waiting || resumed) return;
      waiting = true;
      video.pause();
      wrap.classList.add("waiting");
      tapPrompt.classList.remove("hidden");
      const btn = document.createElement("button");
      btn.className = "video-hotspot";
      btn.type = "button";
      placeHotspot(btn, wrap, video, beat);
      btn.setAttribute("aria-label", tapText);
      btn.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        if (tapped) return;
        tapped = true;
        burst(wrap, event.clientX, event.clientY, "#ffe27a");
        if (opts.playHappy) opts.playHappy();
        if (opts.cheer) opts.cheer(opts.yesText || "Yes");
        resumeStory();
      });
      wrap.appendChild(btn);
      if (opts.speakTap) opts.speakTap(beat.clip);
    };

    wrap.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".video-hotspot, .video-skip")) return;
      burst(wrap, event.clientX, event.clientY, "#fff");
      if (waiting) {
        const hot = wrap.querySelector(".video-hotspot");
        if (hot) {
          hot.classList.remove("nudge");
          void hot.offsetWidth;
          hot.classList.add("nudge");
        }
      }
    });

    const skipBtn = wrap.querySelector(".video-skip");
    let skipHold = 0;
    const clearSkipHold = () => {
      if (!skipHold) return;
      clearTimeout(skipHold);
      skipHold = 0;
    };
    skipBtn.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      clearSkipHold();
      skipHold = setTimeout(() => {
        skipHold = 0;
        if (waiting) {
          resumeStory();
          return;
        }
        finish();
      }, 900);
    });
    skipBtn.addEventListener("pointerup", clearSkipHold);
    skipBtn.addEventListener("pointerleave", clearSkipHold);
    skipBtn.addEventListener("pointercancel", clearSkipHold);

    video.addEventListener("timeupdate", () => {
      if (!waiting && !resumed && video.currentTime >= beat.at) showBeat();
    });
    video.addEventListener("ended", () => {
      if (waiting) return;
      finish();
    });
    video.addEventListener("error", () => {
      if (wrap.stopped || finished) return;
      finish();
    });
    if (opts.speak) opts.speak();
    startPlay();
    return wrap;
  }

  window.ToddlerVideo = { play, stop };
})();
