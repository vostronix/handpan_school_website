/* handpan.school landing — nav, playable handpan synth, ripples */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ===== Nav ===== */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");

  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    if (heroLogoWrap) heroLogoWrap.classList.toggle("no-float", window.scrollY > 0);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  links.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ===== Theme toggle ===== */
  /* The inline head script already applied the saved (or system) theme; here
     we wire the button, persist the choice and keep the browser chrome
     (meta theme-color) and the accessible label in sync. */
  var themeToggle = document.getElementById("themeToggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUi() {
    var light = document.documentElement.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", light ? "true" : "false");
    themeToggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", light ? "#F5F2FB" : "#150B2C");
    }
  }

  themeToggle.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("handpan-theme", next);
    } catch (err) {}
    syncThemeUi();
  });

  syncThemeUi();

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && links.classList.contains("open")) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });

  /* ===== Logo flight: the big hero logo shrinks into the nav on scroll ===== */
  var heroLogo = document.querySelector(".hero-logo");
  var navLogoLink = document.querySelector(".nav-logo");
  var heroLogoWrap = document.querySelector(".hero-logo-wrap");

  if (heroLogo && navLogoLink && !reduceMotion.matches) {
    var FLIGHT_START = 24; // px of scroll before the flight begins
    var FLIGHT_DISTANCE = 420; // px of scroll the flight takes

    var docTop = 0;
    var heroLeft = 0;
    var targetTop = 0;
    var targetLeft = 0;
    var scaleK = 1;
    var ticking = false;

    function measure() {
      var savedTransform = heroLogo.style.transform;
      var savedWrapAnimation = heroLogoWrap ? heroLogoWrap.style.animation : "";
      heroLogo.style.transform = "none";
      if (heroLogoWrap) heroLogoWrap.style.animation = "none";
      var hero = heroLogo.getBoundingClientRect();
      docTop = hero.top + window.scrollY;
      heroLeft = hero.left;
      heroLogo.style.transform = savedTransform;
      if (heroLogoWrap) heroLogoWrap.style.animation = savedWrapAnimation;
      var nav = navLogoLink.getBoundingClientRect();
      targetTop = nav.top;
      targetLeft = nav.left;
      scaleK = nav.width / hero.width;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function updateFlight() {
      ticking = false;
      var t = (window.scrollY - FLIGHT_START) / FLIGHT_DISTANCE;
      t = Math.max(0, Math.min(1, t));
      var e = easeInOutCubic(t);

      // The logo pins to its opening spot, then the eased offset lifts it
      // toward the nav logo: rendered top = docTop - (docTop-targetTop) * e.
      var restDistance = docTop - targetTop;
      var dx = (targetLeft - heroLeft) * e;
      var dy = window.scrollY - restDistance * e;
      var scale = 1 + (scaleK - 1) * e;
      heroLogo.style.transform =
        "translate(" + dx + "px," + dy + "px) scale(" + scale + ")";

      // At t = 1 the flying logo sits exactly on the nav logo, so the swap
      // between the two identical images is invisible.
      var landed = t >= 1;
      heroLogo.style.visibility = landed ? "hidden" : "visible";
      navLogoLink.style.visibility = landed ? "visible" : "hidden";
    }

    var flightReady = false;

    function requestFlight() {
      if (flightReady && !ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFlight);
      }
    }

    // The logoIn entrance also animates transform, so the scroll flight only
    // takes over once it has finished — otherwise the two fight over transform.
    function enableFlight() {
      if (flightReady) return;
      flightReady = true;
      requestFlight();
    }

    measure();
    updateFlight();
    heroLogo.addEventListener("animationend", enableFlight);
    window.setTimeout(enableFlight, 1400); // fallback if animationend never fires
    window.addEventListener("scroll", requestFlight, { passive: true });
    window.addEventListener("resize", function () {
      measure();
      requestFlight();
    });
  }

  /* ===== Scroll reveals ===== */
  /* data-reveal elements glide in as they enter the viewport; data-reveal-stagger
     groups cascade their children one after another. The hidden state lives in CSS
     behind .js and prefers-reduced-motion, so nothing hides without JS or with
     reduced motion. */
  if (!reduceMotion.matches) {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-reveal-stagger]"),
      function (group) {
        Array.prototype.forEach.call(group.children, function (child, index) {
          child.style.setProperty("--reveal-delay", index * 80 + "ms");
        });
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-reveal-delay]"),
      function (el) {
        el.style.setProperty("--reveal-delay", el.getAttribute("data-reveal-delay") + "ms");
      }
    );

    if ("IntersectionObserver" in window) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px -10% 0px" }
      );

      Array.prototype.forEach.call(
        document.querySelectorAll("[data-reveal], [data-reveal-stagger]"),
        function (el) {
          revealObserver.observe(el);
        }
      );
    }
  }

  /* ===== Parallax drift + reading-progress line ===== */
  var scrollProgress = document.querySelector(".scroll-progress");
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));

  if (!reduceMotion.matches && (scrollProgress || parallaxEls.length)) {
    var fxTicking = false;

    function updateScrollFx() {
      fxTicking = false;

      if (scrollProgress) {
        var scrollable = document.documentElement.scrollHeight - window.innerHeight;
        var progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        scrollProgress.style.setProperty(
          "--scroll-progress",
          String(Math.max(0, Math.min(1, progress)))
        );
      }

      if (parallaxEls.length) {
        var viewportMiddle = window.innerHeight / 2;
        parallaxEls.forEach(function (el) {
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
          var rect = el.getBoundingClientRect();
          var offset = (rect.top + rect.height / 2 - viewportMiddle) * speed;
          offset = Math.max(-18, Math.min(18, offset));
          el.style.transform = "translateY(" + offset.toFixed(1) + "px)";
        });
      }
    }

    function requestScrollFx() {
      if (!fxTicking) {
        fxTicking = true;
        window.requestAnimationFrame(updateScrollFx);
      }
    }

    window.addEventListener("scroll", requestScrollFx, { passive: true });
    window.addEventListener("resize", requestScrollFx, { passive: true });
    updateScrollFx();
  }

  /* ===== Heartbeat ripples ===== */
  /* Every lub-dub of the heartbeat glow releases one soft halo and one thin
     water ring at a random spot on the screen: a ripple on the night, never a
     burst. In phase with the CSS heartbeatGlow cycle (920ms, thumps at 14%
     and 42%). Skipped entirely under reduced motion. */
  var emberLayer = document.querySelector(".ember-layer");
  var heartbeatGlow = document.querySelector(".ambient-heartbeat");

  if (emberLayer && heartbeatGlow && !reduceMotion.matches) {
    var HEARTBEAT_MS = 920;

    function spawnRipple(strength) {
      // Random spot, kept a little away from the viewport edges.
      var margin = 0.1;
      var cx = (margin + Math.random() * (1 - margin * 2)) * window.innerWidth;
      var cy = (margin + Math.random() * (1 - margin * 2)) * window.innerHeight;

      // Soft halo that pings outward with the ripple.
      var halo = document.createElement("span");
      halo.className = "ring-halo";
      halo.style.left = cx + "px";
      halo.style.top = cy + "px";
      emberLayer.appendChild(halo);
      var haloAnim = halo.animate(
        [
          { transform: "scale(0.3)", opacity: 0.4 },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: 1500, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
      );
      haloAnim.onfinish = function () {
        halo.remove();
      };

      // One thin water ring, slower and larger on the strong lub. The
      // translate keeps it centred on the spot without a negative margin.
      var ring = document.createElement("span");
      ring.className = "ripple-ping";
      var size = Math.round(150 + 90 * strength);
      ring.style.width = size + "px";
      ring.style.height = size + "px";
      ring.style.left = cx + "px";
      ring.style.top = cy + "px";
      emberLayer.appendChild(ring);
      var ringAnim = ring.animate(
        [
          {
            transform: "translate(-50%, -50%) scale(0.3)",
            opacity: 0.12 + 0.2 * strength,
          },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
        ],
        { duration: 1700, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
      );
      ringAnim.onfinish = function () {
        ring.remove();
      };
    }

    // Fire the lub-dub ripples in phase with the glow's own animation clock.
    function scheduleRipples() {
      window.setTimeout(function () {
        spawnRipple(1);
      }, HEARTBEAT_MS * 0.14);
      window.setTimeout(function () {
        spawnRipple(0.6);
      }, HEARTBEAT_MS * 0.42);
    }

    heartbeatGlow.addEventListener("animationstart", scheduleRipples);
    heartbeatGlow.addEventListener("animationiteration", scheduleRipples);
  }

  /* ===== Night sky: a quiet star field ===== */
  /* A scatter of stars behind everything; a minority twinkle on a slow CSS
     loop, the rest stay still. Reduced motion keeps them exactly as they
     are — no drifters, no bursts, nothing to chase the eye. */
  var nightLayer = document.querySelector(".night-layer");

  if (nightLayer) {
    var STAR_COUNT = 34;
    for (var s = 0; s < STAR_COUNT; s++) {
      var star = document.createElement("span");
      star.className = "sky-star";
      var starSize = (1 + Math.random() * 1.1).toFixed(1);
      star.style.width = starSize + "px";
      star.style.height = starSize + "px";
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 58).toFixed(2) + "%";
      star.style.opacity = (0.12 + Math.random() * 0.3).toFixed(2);
      if (Math.random() < 0.4) {
        star.classList.add("sky-star--tw");
        star.style.setProperty("--tw-duration", (6 + Math.random() * 5).toFixed(1) + "s");
        star.style.setProperty("--tw-delay", (-Math.random() * 8).toFixed(1) + "s");
      }
      nightLayer.appendChild(star);
    }
  }

  /* ===== Footer year ===== */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ===== Playable handpan ===== */
  var svg = document.getElementById("handpan");
  if (!svg) return;

  var fields = Array.prototype.slice.call(svg.querySelectorAll(".field"));
  var ding = svg.querySelector(".ding");

  /* Bell-like handpan tone: a few slightly inharmonic partials,
     each with its own decay, plus a small pitch settle on attack. */
  var PARTIALS = [
    { ratio: 1.0, gain: 1.0, decay: 3.4 },
    { ratio: 2.01, gain: 0.38, decay: 2.2 },
    { ratio: 2.98, gain: 0.18, decay: 1.5 },
    { ratio: 4.16, gain: 0.08, decay: 1.0 },
  ];

  var audio = null;

  function ensureAudio() {
    if (audio) {
      if (audio.ctx.state === "suspended") audio.ctx.resume();
      return audio;
    }
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    var ctx = new Ctx();
    var master = ctx.createGain();
    master.gain.value = 0.5;
    var lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 9000;
    var compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 6;
    master.connect(lowpass);
    lowpass.connect(compressor);
    compressor.connect(ctx.destination);
    audio = { ctx: ctx, master: master };
    return audio;
  }

  function playNote(freq, options) {
    var a = ensureAudio();
    if (!a) return;
    var opts = options || {};
    var velocity = opts.velocity == null ? 1 : opts.velocity;
    var scale = opts.decayScale == null ? 1 : opts.decayScale;
    var t0 = a.ctx.currentTime + 0.005;

    PARTIALS.forEach(function (partial, index) {
      var osc = a.ctx.createOscillator();
      osc.type = "sine";
      var peak = 0.16 * partial.gain * velocity;
      var decay = partial.decay * scale;
      var env = a.ctx.createGain();

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peak, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);

      if (index === 0) {
        osc.frequency.setValueAtTime(freq * 1.014, t0);
        osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.1);
      } else {
        osc.frequency.setValueAtTime(freq * partial.ratio, t0);
      }

      osc.connect(env);
      env.connect(a.master);
      osc.start(t0);
      osc.stop(t0 + decay + 0.1);
    });
  }

  /* ===== Strike feedback: pulse + ripple ===== */
  svg.addEventListener("animationend", function (event) {
    var field = event.target.closest ? event.target.closest(".field") : null;
    if (field && event.animationName === "strike") field.classList.remove("struck");
  });

  function spawnRipple(field, size) {
    if (reduceMotion.matches) return;
    var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("class", "ripple");
    circle.setAttribute("r", String(size || 40));
    circle.setAttribute("cx", "0");
    circle.setAttribute("cy", "0");
    field.appendChild(circle);
    var animation = circle.animate(
      [
        { transform: "scale(1)", opacity: 0.55 },
        { transform: "scale(2.1)", opacity: 0 },
      ],
      { duration: 900, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
    );
    animation.onfinish = function () {
      circle.remove();
    };
  }

  /* Note particles: the struck note lifts off its field and fades upward, a
     small burst of the sound made visible. */
  var noteLayer = document.querySelector(".note-layer");

  function spawnNoteParticle(field, note, isDing) {
    if (!noteLayer || reduceMotion.matches || !note) return;
    var rect = field.getBoundingClientRect();
    var particle = document.createElement("span");
    particle.className = isDing ? "note-particle note-particle--ding" : "note-particle";
    particle.textContent = note;
    particle.style.left = (rect.left + rect.width / 2).toFixed(1) + "px";
    particle.style.top = (rect.top + rect.height * 0.18).toFixed(1) + "px";
    noteLayer.appendChild(particle);

    var drift = (Math.random() - 0.5) * 30;
    var animation = particle.animate(
      [
        { transform: "translate(-50%, 0px) scale(0.85)", opacity: 0 },
        { transform: "translate(-50%, -16px) scale(1)", opacity: 0.95, offset: 0.16 },
        {
          transform: "translate(calc(-50% + " + drift.toFixed(0) + "px), -58px) scale(1.05)",
          opacity: 0,
        },
      ],
      { duration: isDing ? 1700 : 1400, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
    );
    animation.onfinish = function () {
      particle.remove();
    };
  }

  function strike(field) {
    var freq = parseFloat(field.getAttribute("data-freq"));
    var isDing = field === ding;
    playNote(freq, {
      velocity: isDing ? 0.85 : 1,
      decayScale: isDing ? 1.2 : 1,
    });
    if (!reduceMotion.matches) {
      field.classList.remove("struck");
      void field.getBoundingClientRect();
      field.classList.add("struck");
    }
    spawnRipple(field, isDing ? 52 : 40);
    spawnNoteParticle(field, field.getAttribute("data-note"), isDing);
  }

  fields.forEach(function (field) {
    field.addEventListener("pointerdown", function () {
      strike(field);
    });
    field.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        strike(field);
      }
    });
  });

  /* Keys 1–8 play the tone fields, clockwise from the top */
  document.addEventListener("keydown", function (event) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    var tag = (event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || event.target.isContentEditable) return;
    var index = "12345678".indexOf(event.key);
    if (index > -1 && fields[index]) strike(fields[index]);
  });

  /* One orchestrated opening moment: a single wave leaves the ding */
  if (ding && !reduceMotion.matches) {
    window.setTimeout(function () {
      spawnRipple(ding, 52);
    }, 650);
  }
})();