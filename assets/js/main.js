/* =========================================================
   Tahmid & Tonni — Our First Date
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------
     Loader
  ------------------------------------------------------- */
  var loader = document.getElementById("loader");
  var loaderDone = false;
  function hideLoader() {
    if (loaderDone || !loader) return;
    loaderDone = true;
    loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    setTimeout(function () { loader.setAttribute("aria-hidden", "true"); }, 900);
  }
  window.addEventListener("load", function () { setTimeout(hideLoader, 350); });
  setTimeout(hideLoader, 2200);

  /* -------------------------------------------------------
     Scroll progress + nav state + active link
  ------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var progress = document.getElementById("scrollProgress");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, y / h) : 0;
    if (progress) progress.style.transform = "scaleX(" + p + ")";
    if (nav) nav.classList.toggle("is-scrolled", y > 60);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  var sectionLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + entry.target.id;
          if (on) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    ["day", "album", "films", "countdown"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  /* -------------------------------------------------------
     Reveal on scroll
  ------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* -------------------------------------------------------
     Gallery
  ------------------------------------------------------- */
  var photos = window.PHOTOS || [];
  var gallery = document.getElementById("gallery");
  var galleryButtons = [];

  if (gallery && photos.length) {
    photos.forEach(function (p, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ph";
      btn.setAttribute("aria-label", "Open photo " + (i + 1) + ": " + p.caption);
      btn.style.setProperty("--ar", p.ratio);
      btn.style.backgroundImage = "url('" + p.lqip + "')";
      btn.dataset.index = String(i);

      var num = document.createElement("span");
      num.className = "ph__num";
      num.textContent = String(i + 1).padStart(2, "0");

      var img = document.createElement("img");
      img.src = "assets/photos/thumb/" + p.id + ".jpg";
      img.alt = p.caption;
      img.loading = i < 4 ? "eager" : "lazy";
      img.decoding = "async";
      img.width = 900;
      img.height = Math.round(900 / p.ratio);
      img.addEventListener("load", function () { btn.classList.add("is-loaded"); });
      if (img.complete) btn.classList.add("is-loaded");

      var cap = document.createElement("span");
      cap.className = "ph__cap";
      cap.textContent = p.caption;

      btn.appendChild(img);
      btn.appendChild(num);
      btn.appendChild(cap);
      btn.addEventListener("click", function () { openLightbox(i); });
      gallery.appendChild(btn);
      galleryButtons.push(btn);
    });
  }

  /* -------------------------------------------------------
     Lightbox
  ------------------------------------------------------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");
  var lbCount = document.getElementById("lbCount");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var current = 0;
  var lastFocus = null;
  var touchStart = null;
  var preloaded = {};

  function preload(i) {
    if (i < 0 || i >= photos.length || preloaded[i]) return;
    preloaded[i] = true;
    var im = new Image();
    im.src = "assets/photos/full/" + photos[i].id + ".jpg";
  }

  function renderPhoto(i) {
    current = (i + photos.length) % photos.length;
    var p = photos[current];

    lb.classList.add("is-loading");
    lbImg.classList.remove("is-loaded");
    lbImg.src = "assets/photos/full/" + p.id + ".jpg";
    lbImg.alt = p.caption;
    lbCap.textContent = p.caption;
    lbCount.textContent =
      String(current + 1).padStart(2, "0") + " / " + String(photos.length).padStart(2, "0");

    if (lbImg.complete && lbImg.naturalWidth) {
      lbImg.classList.add("is-loaded");
      lb.classList.remove("is-loading");
    }

    preload(current + 1);
    preload(current - 1);
  }

  function openLightbox(i) {
    if (!lb || !photos.length) return;
    lastFocus = document.activeElement;
    renderPhoto(i);
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    var closeBtn = lb.querySelector(".lb__close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  if (lb) {
    lbImg.addEventListener("load", function () {
      lbImg.classList.add("is-loaded");
      lb.classList.remove("is-loading");
    });

    lb.querySelectorAll("[data-lb-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    if (lbPrev) lbPrev.addEventListener("click", function () { renderPhoto(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { renderPhoto(current + 1); });

    lb.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      touchStart = { x: e.clientX, y: e.clientY };
    });
    lb.addEventListener("pointerup", function (e) {
      if (!touchStart) return;
      var dx = e.clientX - touchStart.x;
      var dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dy) < 80) {
        renderPhoto(current + (dx < 0 ? 1 : -1));
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") renderPhoto(current + 1);
      else if (e.key === "ArrowLeft") renderPhoto(current - 1);
      else if (e.key === "Tab") {
        var focusables = lb.querySelectorAll("button");
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* -------------------------------------------------------
     Films
  ------------------------------------------------------- */
  var films = document.querySelectorAll(".film");
  films.forEach(function (film) {
    var btn = film.querySelector(".film__btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      pauseMusic();
      stopGestureStart();
      films.forEach(function (other) {
        var v = other.querySelector("video");
        if (v) v.pause();
      });
      var video = document.createElement("video");
      video.src = film.dataset.src;
      video.poster = film.dataset.poster;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.addEventListener("error", function () {
        showToast("This film could not be played — try opening it directly.");
      });
      film.querySelector(".film__frame").replaceChildren(video);
      film.classList.add("is-playing");
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    });
  });

  /* -------------------------------------------------------
     Dates + countdown
  ------------------------------------------------------- */
  var FIRST = new Date("2026-10-19T00:00:00+06:00").getTime();
  var SECOND = new Date("2026-12-11T00:00:00+06:00").getTime();
  var DAY = 86400000;

  var heroDays = document.getElementById("heroDays");
  var heroDaysLabel = document.getElementById("heroDaysLabel");
  var daysSince = document.getElementById("daysSince");
  var cd = document.getElementById("cd");
  var ch = document.getElementById("ch");
  var cm = document.getElementById("cm");
  var cs = document.getElementById("cs");
  var countLine = document.getElementById("countLine");
  var trackFill = document.getElementById("trackFill");
  var trackHeart = document.getElementById("trackHeart");
  var trackPct = document.getElementById("trackPct");
  var lastLine = "";

  function pad(n) { return String(Math.max(0, n)).padStart(2, "0"); }

  function setNum(el, value, animate) {
    if (!el) return;
    var next = pad(value);
    if (el.textContent === next) return;
    el.textContent = next;
    if (animate && !reduceMotion) {
      el.classList.remove("is-tick");
      void el.offsetWidth;
      el.classList.add("is-tick");
    }
  }

  function updateCountdown() {
    var now = Date.now();
    var diff = SECOND - now;

    if (heroDays) {
      var dLeft = Math.max(0, Math.floor(diff / DAY));
      heroDays.textContent = String(dLeft);
    }
    if (daysSince) daysSince.textContent = String(Math.max(0, Math.floor((now - FIRST) / DAY)));

    var total = SECOND - FIRST;
    var pct = Math.max(0, Math.min(1, (now - FIRST) / total));

    if (diff <= 0) {
      setNum(cd, 0, false);
      setNum(ch, 0, false);
      setNum(cm, 0, false);
      setNum(cs, 0, false);
      if (lastLine !== "today") {
        lastLine = "today";
        if (countLine) countLine.innerHTML = "It&rsquo;s the 11th. Today is ours &mdash; <strong>happy second date, Tonni</strong>. &hearts;";
      }
    } else {
      var days = Math.floor(diff / DAY);
      var hours = Math.floor((diff % DAY) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      setNum(cd, days, true);
      setNum(ch, hours, true);
      setNum(cm, mins, true);
      setNum(cs, secs, false);

      var key = days + ":" + hours;
      if (lastLine !== key) {
        lastLine = key;
        if (countLine) {
          var dayTxt = days === 1 ? "1 day" : days + " days";
          var hourTxt = hours === 1 ? "1 hour" : hours + " hours";
          countLine.innerHTML = "<strong>" + dayTxt + "</strong> and <strong>" + hourTxt +
            "</strong> until I see you again.";
        }
      }
    }

    if (trackFill) trackFill.style.width = (pct * 100).toFixed(2) + "%";
    if (trackHeart) trackHeart.style.left = (pct * 100).toFixed(2) + "%";
    if (trackPct) trackPct.textContent = Math.round(pct * 100) + "% of the wait";
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------
     Toast
  ------------------------------------------------------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3600);
  }

  /* -------------------------------------------------------
     Our song — "Jhol"
     Tries to start the moment the page opens. If the browser
     blocks sound without a gesture, it starts on the very
     first tap / click / key press instead.
  ------------------------------------------------------- */
  var bgm = document.getElementById("bgm");
  var musicBtn = document.getElementById("musicToggle");
  var musicArmed = false;
  var fadeTimer = null;

  function musicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-on", !!playing);
    musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    musicBtn.setAttribute(
      "aria-label",
      playing ? "Pause Jhol — our song" : "Play Jhol — our song"
    );
    if (playing) musicBtn.classList.remove("is-hint");
  }

  function fadeIn() {
    if (!bgm) return;
    clearInterval(fadeTimer);
    var from = 0;
    var to = 0.34;
    var startedAt = Date.now();
    bgm.volume = from;
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - startedAt) / 1600);
      bgm.volume = from + (to - from) * k;
      if (k >= 1) clearInterval(fadeTimer);
    }, 70);
  }

  function stopGestureStart() {
    musicArmed = false;
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
      document.removeEventListener(ev, startOnGesture, true);
    });
    if (musicBtn) musicBtn.classList.remove("is-hint");
  }

  function startOnGesture(e) {
    if (!bgm || !musicArmed) return;
    if (e.target && e.target.closest && e.target.closest(".film, #musicToggle")) return;
    playMusic(true);
  }

  function armGestureStart() {
    if (musicArmed || !bgm) return;
    musicArmed = true;
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
      document.addEventListener(ev, startOnGesture, true);
    });
    if (musicBtn) musicBtn.classList.add("is-hint");
    setTimeout(function () {
      if (bgm && bgm.paused) {
        showToast("Tap anywhere to play \u201cJhol\u201d \u2014 our song \u2665");
      }
    }, 2400);
  }

  function playMusic(fromGesture) {
    if (!bgm) return;
    var attempt;
    try {
      attempt = bgm.play();
    } catch (err) {
      armGestureStart();
      return;
    }
    if (attempt && attempt.then) {
      attempt.then(function () {
        stopGestureStart();
      }).catch(function () {
        if (!fromGesture) armGestureStart();
      });
    } else {
      stopGestureStart();
    }
  }

  function pauseMusic() {
    if (!bgm) return;
    bgm.pause();
  }

  if (bgm) {
    bgm.volume = 0.34;
    bgm.addEventListener("play", function () {
      musicUI(true);
      stopGestureStart();
      fadeIn();
    });
    bgm.addEventListener("pause", function () {
      musicUI(false);
    });
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", function () {
      if (!bgm) return;
      if (bgm.paused) playMusic(true);
      else pauseMusic();
    });
  }

  playMusic(false);

  /* -------------------------------------------------------
     Add to calendar (.ics)
  ------------------------------------------------------- */
  var addCal = document.getElementById("addCal");
  if (addCal) {
    addCal.addEventListener("click", function () {
      function stamp(d) {
        return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      }
      var ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Tahmid and Tonni//Our Second Date//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:second-date-tahmid-tonni-20261211@ours",
        "DTSTAMP:" + stamp(new Date()),
        "DTSTART;VALUE=DATE:20261211",
        "DTEND;VALUE=DATE:20261212",
        "SUMMARY:Our Second Date - Tahmid & Tonni",
        "DESCRIPTION:19.10.2026 was only the beginning. See you on the 11th.",
        "BEGIN:VALARM",
        "TRIGGER:-PT12H",
        "ACTION:DISPLAY",
        "DESCRIPTION:Tomorrow is our second date!",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "our-second-date.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast("Saved. See you on 11.12.2026 \u2665");
    });
  }

  /* -------------------------------------------------------
     Hero petals
  ------------------------------------------------------- */
  (function petals() {
    var canvas = document.getElementById("petals");
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, running = true, raf = null, visible = true;
    var colors = ["#e9b4ba", "#d98a95", "#f0d6d4", "#c06a76"];
    var bits = [];

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function make() {
      var count = w < 720 ? 9 : 17;
      bits = [];
      for (var i = 0; i < count; i++) {
        bits.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2.2 + Math.random() * 4.4,
          vy: 0.18 + Math.random() * 0.5,
          vx: -0.18 + Math.random() * 0.36,
          rot: Math.random() * Math.PI * 2,
          vr: (-0.01 + Math.random() * 0.02),
          a: 0.12 + Math.random() * 0.34,
          c: colors[(Math.random() * colors.length) | 0],
          sway: 0.4 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < bits.length; i++) {
        var p = bits[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.18 * p.sway;
        p.phase += 0.012;
        p.rot += p.vr;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    }

    resize();
    make();
    draw();

    window.addEventListener("resize", function () {
      resize();
      make();
    });

    document.addEventListener("visibilitychange", function () {
      running = !document.hidden && visible;
      if (running) { cancelAnimationFrame(raf); draw(); }
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        running = visible && !document.hidden;
        if (running) draw();
      }, { threshold: 0 }).observe(canvas);
    }
  })();

  /* -------------------------------------------------------
     Little heart burst
  ------------------------------------------------------- */
  var footHeart = document.getElementById("footHeart");
  if (footHeart) {
    footHeart.addEventListener("click", function () {
      var rect = footHeart.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      for (var i = 0; i < 9; i++) {
        (function (i) {
          var el = document.createElement("span");
          el.className = "mini-heart";
          el.textContent = "\u2665";
          el.style.left = cx + (Math.random() * 44 - 22) + "px";
          el.style.top = cy + (Math.random() * 16 - 8) + "px";
          el.style.fontSize = (10 + Math.random() * 10) + "px";
          el.style.animationDelay = (i * 0.035) + "s";
          document.body.appendChild(el);
          setTimeout(function () { el.remove(); }, 1500 + i * 40);
        })(i);
      }
      showToast("Right back at you, Tonni \u2665");
    });
  }

  /* -------------------------------------------------------
     Subtle image parallax on interlude (desktop only)
  ------------------------------------------------------- */
  var interludeBg = document.querySelector(".interlude__bg");
  if (interludeBg && !reduceMotion && window.matchMedia("(min-width: 861px)").matches) {
    window.addEventListener("scroll", function () {
      var section = interludeBg.parentElement;
      var rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var shift = (rect.top + rect.height / 2 - window.innerHeight / 2) * 0.06;
      interludeBg.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
    }, { passive: true });
  }
})();
