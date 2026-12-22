// Story videos pause partway. A tap on the glowing thing lets the rest of the video play.
(function () {
  const BEATS = {
    "drive-to-hospital.mp4": { at: 0.8, x: 42, y: 58, clip: "video-tap-car", km: "ចុចឡាន!", en: "Tap the car!" },
    "arrive-hospital.mp4": { at: 0.8, x: 28, y: 58, clip: "video-tap-car", km: "ចុចឡាន!", en: "Tap the car!" },
    "meet-doctor.mp4": { at: 0.8, x: 32, y: 40, clip: "video-tap-doctor", km: "ចុចគ្រូពេទ្យ!", en: "Tap the doctor!" },
    "wash-hands.mp4": { at: 0.8, x: 50, y: 68, clip: "video-tap-hands", km: "ចុចដៃ!", en: "Tap the hands!" },
    "doctor-coat.mp4": { at: 0.8, x: 50, y: 58, clip: "video-tap-doctor", km: "ចុចគ្រូពេទ្យ!", en: "Tap the doctor!" },
    "exam-room.mp4": { at: 0.8, x: 78, y: 58, clip: "video-tap-doctor", km: "ចុចគ្រូពេទ្យ!", en: "Tap the doctor!" },
    "bandage-arm.mp4": { at: 0.8, x: 42, y: 62, clip: "video-tap-bandage", km: "ចុចបង់រុំ!", en: "Tap the bandage!" },
    "patient-better.mp4": { at: 0.8, x: 64, y: 58, clip: "video-tap-bear", km: "ចុចខ្លាឃ្មុំ!", en: "Tap the bear!" },
    "all-better.mp4": { at: 0.8, x: 40, y: 62, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "goodbye-wave.mp4": { at: 0.8, x: 28, y: 58, clip: "video-tap-bear", km: "ចុចខ្លាឃ្មុំ!", en: "Tap the bear!" },
    "christmas-morning.mp4": { at: 0.8, x: 28, y: 48, clip: "video-tap-window", km: "ចុចបង្អួច!", en: "Tap the window!" },
    "tree-lights.mp4": { at: 0.8, x: 62, y: 42, clip: "video-tap-tree", km: "ចុចដើមឈើ!", en: "Tap the tree!" },
    "wrap-presents.mp4": { at: 0.8, x: 48, y: 68, clip: "video-tap-present", km: "ចុចអំណោយ!", en: "Tap the present!" },
    "santa-sleigh.mp4": { at: 0.8, x: 62, y: 28, clip: "video-tap-sleigh", km: "ចុចរទេះ!", en: "Tap the sleigh!" },
    "deliver-gifts.mp4": { at: 0.8, x: 32, y: 46, clip: "video-tap-present", km: "ចុចអំណោយ!", en: "Tap the present!" },
    "christmas-party.mp4": { at: 0.8, x: 42, y: 58, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "fire-station.mp4": { at: 0.8, x: 52, y: 46, clip: "video-tap-fire-engine", km: "ចុចឡានពន្លត់ភ្លើង!", en: "Tap the fire engine!" },
    "fire-drive.mp4": { at: 0.75, x: 58, y: 50, clip: "video-tap-fire-engine", km: "ចុចឡានពន្លត់ភ្លើង!", en: "Tap the fire engine!" },
    "fire-hose.mp4": { at: 0.7, x: 28, y: 52, clip: "video-tap-hose", km: "ចុចទុយោ!", en: "Tap the hose!" },
    "fire-rescue.mp4": { at: 0.8, x: 36, y: 46, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "fire-safe.mp4": { at: 0.8, x: 48, y: 56, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "fire-party.mp4": { at: 0.8, x: 40, y: 56, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "rocket-ready.mp4": { at: 0.8, x: 72, y: 46, clip: "video-tap-rocket", km: "ចុចរ៉ុក្កែត!", en: "Tap the rocket!" },
    "rocket-launch.mp4": { at: 0.7, x: 50, y: 40, clip: "video-tap-rocket", km: "ចុចរ៉ុក្កែត!", en: "Tap the rocket!" },
    "rocket-space.mp4": { at: 0.8, x: 40, y: 52, clip: "video-tap-rocket", km: "ចុចរ៉ុក្កែត!", en: "Tap the rocket!" },
    "rocket-moon.mp4": { at: 0.8, x: 38, y: 50, clip: "video-tap-bunny", km: "ចុចទន្សាយ!", en: "Tap the bunny!" },
    "rocket-home.mp4": { at: 0.8, x: 36, y: 40, clip: "video-tap-rocket", km: "ចុចរ៉ុក្កែត!", en: "Tap the rocket!" },
    "farm-home.mp4": { at: 0.8, x: 48, y: 52, clip: "video-tap-cow", km: "ចុចគោ!", en: "Tap the cow!" },
    "dino-valley.mp4": { at: 0.8, x: 58, y: 46, clip: "video-tap-dinosaur", km: "ចុចដាយណូស័រ!", en: "Tap the dinosaur!" },
    "dino-drive.mp4": { at: 0.8, x: 56, y: 54, clip: "video-tap-car", km: "ចុចឡាន!", en: "Tap the car!" },
    "dino-dig.mp4": { at: 0.8, x: 58, y: 64, clip: "video-tap-egg", km: "ចុចពង!", en: "Tap the egg!" },
    "dino-hatch.mp4": { at: 0.7, x: 50, y: 52, clip: "video-tap-egg", km: "ចុចពង!", en: "Tap the egg!" },
    "dino-feed.mp4": { at: 0.8, x: 40, y: 46, clip: "video-tap-dinosaur", km: "ចុចដាយណូស័រ!", en: "Tap the dinosaur!" },
    "dino-party.mp4": { at: 0.8, x: 48, y: 50, clip: "video-tap-dinosaur", km: "ចុចដាយណូស័រ!", en: "Tap the dinosaur!" },
  };

  let active = null;

  function fileName(src) {
    return String(src).split("/").pop();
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
    const beat = BEATS[fileName(opts.src)] || { at: 0.8, x: 50, y: 50, clip: "video-tap-car", km: "ចុចឡាន!", en: "Tap the car!" };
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

    const finish = () => {
      if (finished) return;
      finished = true;
      stop(wrap);
      opts.next();
    };

    const resumeStory = () => {
      if (finished || !waiting) return;
      waiting = false;
      resumed = true;
      wrap.classList.remove("waiting");
      tapPrompt.classList.add("hidden");
      const hot = wrap.querySelector(".video-hotspot");
      if (hot) hot.remove();
      video.play().catch(finish);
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
      btn.style.left = beat.x + "%";
      btn.style.top = beat.y + "%";
      btn.setAttribute("aria-label", tapText);
      btn.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        burst(wrap, event.clientX, event.clientY, "#ffe27a");
        if (opts.playHappy) opts.playHappy();
        if (opts.cheer) opts.cheer(opts.yesText || "Yes!");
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

    wrap.querySelector(".video-skip").addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      if (waiting) {
        resumeStory();
        return;
      }
      finish();
    });

    video.addEventListener("timeupdate", () => {
      if (!waiting && !resumed && video.currentTime >= beat.at) showBeat();
    });
    video.addEventListener("ended", () => {
      if (waiting) return;
      finish();
    });
    video.addEventListener("error", finish);
    if (opts.speak) opts.speak();
    video.play().catch(finish);
    return wrap;
  }

  window.ToddlerVideo = { play, stop };
})();
