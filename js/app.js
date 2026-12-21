/* Brad Devices brand site — shared interactions
   Dark/light theme persistence + the motion stack: GSAP 3.13.0 +
   ScrollTrigger 3.13.0 + Lenis 1.3.11, all vendored and hash-gated
   (site/vendor/MANIFEST.md). Reduced-motion and no-JS readers get the
   full page, always. */

/* The ASCII mark of Brad Devices, printed at the top of a terminal.
 *
 * The art lives once, in brand/ascii/, and reaches the browser through
 * site/js/brad-ascii.js — published by tools/gen_ascii.py, the same way the
 * CLI headers get it. One mark, two consumers, no hand-copied art.
 *
 * It is aria-hidden on purpose: a screen reader should hear the sentence the
 * terminal is about to run, not five rows of block characters. */
function bradAsciiBanner(pre, name) {
  if (!pre || !window.BradAscii) return;
  var lines = window.BradAscii.lines(name || "mini");
  if (!lines.length) return;
  var art = document.createElement("div");
  art.className = "term-banner";
  art.setAttribute("aria-hidden", "true");
  for (var i = 0; i < lines.length; i++) {
    var row = document.createElement("div");
    row.textContent = lines[i];
    art.appendChild(row);
  }
  pre.appendChild(art);
}

(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Nav toggle ----
     A menu is a stateful control, not a CSS class. The button says whether it
     is open, the menu it controls is named, and every way out of the menu
     closes it: the button, a link, Escape, a click outside, and growing past
     the breakpoint. Without the last four, a phone user can tab into links
     that are scrolled out of sight and never get back. */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    if (!links.id) links.id = "primary-nav";
    toggle.setAttribute("aria-controls", links.id);

    function setMenu(open, focusFirst) {
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      toggle.textContent = open ? "Close" : "Menu";
      if (open && focusFirst) {
        var first = links.querySelector("a");
        if (first) first.focus();
      }
    }
    setMenu(false, false);

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true", true);
    });
    // Delegated: one listener survives replaced links, unlike binding each
    // anchor at load time.
    links.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (!a) return;
      setMenu(false, false);
      // An in-page link leaves its own target hidden by the closed menu, so
      // send focus somewhere the user can still see.
      if ((a.getAttribute("href") || "").charAt(0) === "#") toggle.focus();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!links.contains(e.target) && !toggle.contains(e.target)) setMenu(false, false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, false);
      }
    });
  }

  /* ---- Theme toggle + persistence ---- */
  var themeBtn = document.querySelector("[data-theme-toggle]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeIcon = document.querySelector('link[rel~="icon"]');
  var themeIconBase = themeIcon ? themeIcon.getAttribute("href") : null;
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function syncThemeUI() {
    if (!themeBtn) return;
    var light = currentTheme() === "light";
    themeBtn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    // Pressed means light mode is on. The icon alone cannot say that to a
    // screen reader, and the label changes on every click.
    themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
    if (themeMeta) themeMeta.setAttribute("content", light ? "#D9DEE5" : "#0E1117");
    /* The white favicon is invisible on the light chrome rail — the icon
       follows the theme like the wordmark does. */
    if (themeIcon && themeIconBase) {
      themeIcon.setAttribute("href", light
        ? themeIconBase.replace("icon-white.svg", "icon-black.svg")
        : themeIconBase);
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("bdTheme", next); } catch (e) {}
      syncThemeUI();
    });
    syncThemeUI();
  }

  /* ---- Motion stack: GSAP 3.13.0 + ScrollTrigger 3.13.0 + Lenis 1.3.11 ----
     Vendored and hash-gated (site/vendor/MANIFEST.md). Retired here: Motion
     One — one engine, not two. Rules wired in, not hoped for:
       - prefers-reduced-motion kills every entry in this section;
       - Lenis smooths wheel on fine pointers only, never touch (the OS gives
         mobile its own momentum, and mid-tier Android keeps its battery);
       - content never hides behind CSS waiting for JS: .reveal carries a
         <noscript> override on every page.                               */

  if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  // Only now that the triggers exist may content start hidden. Without this
  // gate a failed bundle or a full-page capture leaves empty sections.
  if (!reduce) document.documentElement.classList.add("js-motion");
  if (!reduce && window.Lenis && window.matchMedia("(pointer: fine)").matches) {
    var lenis = new Lenis({ syncTouch: false, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("has-lenis");
  }

  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var show = function (el) { el.classList.add("visible"); };

  if (revealEls.length && !reduce) {
    // No staggered delays: DESIGN.md §7 says a reveal never stacks. One
    // trigger, 0.6s, 24px -- the motion is an entrance, not a narrative.
    revealEls.forEach(function (el) {
      gsap.set(el, { opacity: 0, y: 24 });
      ScrollTrigger.create({
        trigger: el, start: "top 92%", once: true,
        onEnter: function () {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: [0.22, 1, 0.36, 1],
                        onComplete: function () { show(el); } });
        }
      });
    });
  }

  /* ---- Scroll progress rail ---- */
  var bar = document.getElementById("scroll-progress");
  if (bar && !reduce) {
    ScrollTrigger.create({
      trigger: document.body, start: "top top", end: "bottom bottom",
      onUpdate: function (self) { bar.style.transform = "scaleX(" + self.progress + ")"; }
    });
  }

  /* ---- Hero scroll-linked fade + parallax (home only) ---- */
  var hero = document.getElementById("hero-home");
  var heroInner = document.getElementById("hero-inner");
  if (hero && heroInner && !reduce) {
    gsap.to(heroInner, { opacity: 0.3, y: 70, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }
  /* ---- The workbench pilot: the /now/ board staggers in ---- */
  var nowBoard = document.querySelector(".now-card");
  if (nowBoard && !reduce) {
    gsap.from(".now-card", { opacity: 0, y: 24, duration: 0.6, ease: "power3.out",
      scrollTrigger: { trigger: nowBoard.closest(".grid"), start: "top 88%", once: true } });
  }
  }

  /* ---- Animated counters ----
   * The server-rendered HTML already carries the real value. Read it as the
   * animation's start point so a JS-enabled reader never sees the number
   * flash to zero; the count-up only runs when the markup holds a different
   * placeholder (for example, an un-baked page). Crawlers and no-JS readers
   * get the final number from the DOM either way.
   */
  var counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var rendered = parseFloat(String(el.textContent).replace(/[^0-9.-]/g, ""));
    var start = isFinite(rendered) ? rendered : 0;
    if (!isFinite(target)) return;
    if (start === target) { el.textContent = target.toFixed(decimals); return; }
    var dur = 1400;
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (start + (target - start) * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  var counterIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        runCounter(e.target);
        counterIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(function (el) { counterIO.observe(el); });

  /* ---- Live terminal replay ----
   * Replays a REAL, recorded session from the shipped toolchain.
   * Each line: cmd + out + ok.
   */
  window.BradTerminal = function (host, data, opts) {
    opts = opts || {};
    var speed = opts.speed || 42;          /* ms per character */
    var cmdWait = opts.cmdWait || 500;
    var lineWait = opts.lineWait || 120;

    host.innerHTML = "";
    var pre = document.createElement("div");
    pre.className = "term-body";
    host.appendChild(pre);
    bradAsciiBanner(pre, "block");

    var i = 0;
    function type(text, onDone) {
      var j = 0;
      var node = document.createElement("div");
      node.style.whiteSpace = "pre-wrap";
      pre.appendChild(node);
      if (reduce) { node.textContent = text; onDone(); return; }
      (function tick() {
        if (j <= text.length) {
          node.textContent = text.slice(0, j);
          if (pre) pre.scrollTop = pre.scrollHeight;
          j++;
          setTimeout(tick, speed);
        } else {
          onDone();
        }
      })();
    }
    function cursorLine() {
      var node = document.createElement("div");
      node.className = "c-live";
      var p = document.createElement("span");
      p.className = "prompt";
      p.textContent = "$ ";
      var span = document.createElement("span");
      span.appendChild(document.createTextNode(""));
      span.appendChild(Object.assign(document.createElement("span"), { className: "term-cursor" }));
      node.appendChild(p);
      node.appendChild(span);
      pre.appendChild(node);
      return { node: node, span: span };
    }
    function next() {
      if (i >= data.length) {
        var done = document.createElement("div");
        done.className = "dim";
        done.style.marginTop = "14px";
        done.innerHTML = "&nbsp;◼ end of recorded session — real output from the reference toolchain in this repo";
        pre.appendChild(done);
        return;
      }      var step = data[i++];
      var cur = cursorLine();
      var cmd = "$ " + step.cmd;
      type(cmd, function () {
        setTimeout(function () {
          cur.node.remove();
          var s = cur.span;
          s.parentNode.replaceChild(document.createElement("span"), s);
          var out = document.createElement("div");
          out.innerHTML = step.out + "&nbsp;<span class='term-cursor'></span>";
          out.style.whiteSpace = "pre-wrap";
          out.style.color = step.ok ? "var(--live)" : "var(--orbit-muted)";
          pre.appendChild(out);
          setTimeout(next, cmdWait);
        }, cmdWait);
      });
    }
    next();
  };

  /* ── Live loop: the toolchain itself, running in this tab. ──
   * bradvector.wasm is compiled from the repo's real bradc.c + bvrt.c
   * (clang --target=wasm32). The terminal below executes assemble, run
   * and gdb for real. Falls back to the recorded session if wasm fails. */
  window.BradWasm = (function () {
    var inst = null;
    function cstr() {
      var e = inst.exports;
      var len = e.brad_wasm_out_len();
      var mem = new Uint8Array(e.memory.buffer);
      var p = e.brad_wasm_out();
      var s = "";
      for (var i = 0; i < len; i++) s += String.fromCharCode(mem[p + i]);
      return s;
    }
    return {
      loaded: function () { return !!inst; },
      load: function () {
        return fetch("/assets/bradvector.wasm").then(function (r) {
          if (!r.ok) throw new Error("wasm fetch " + r.status);
          return r.arrayBuffer();
        }).then(function (buf) {
          return WebAssembly.instantiate(buf, {});
        }).then(function (res) {
          inst = res.instance;
          return inst;
        }, function (err) { inst = null; throw err; });
      },
      call: function (name) {
        if (!inst) throw new Error("wasm not loaded");
        var rc = inst.exports[name]();
        return { rc: rc, out: cstr() };
      }
    };
  })();

  window.BradLive = function (host, fallback, opts) {
    opts = opts || {};
    var speed = opts.speed || 1;               /* ms per char; wasm output is long */
    var cmdWait = opts.cmdWait || 500;

    host.innerHTML = "";
    var pre = document.createElement("div");
    pre.className = "term-body";
    host.appendChild(pre);

    function outMain(text, color, done) {
      var node = document.createElement("div");
      node.style.whiteSpace = "pre-wrap";
      if (color) node.style.color = color;
      pre.appendChild(node);
      // Reduced motion also means a deterministic page: no per-character
      // timers, so the terminal has its final height on first paint. This
      // removes the layout growth a full-page capture was seeing.
      if (reduce) {
        node.textContent = text;
        if (done) done();
        return node;
      }
      var j = 0;
      (function tick() {
        if (j <= text.length) {
          node.textContent = text.slice(0, j);
          if (pre) pre.scrollTop = pre.scrollHeight;
          j++; setTimeout(tick, speed);
        }
        else if (done) done();
      })();
      return node;
    }
    function prompt(cmd, done) {
      var node = document.createElement("div");
      node.className = "c-live";
      var p = document.createElement("span");
      p.className = "prompt";
      p.textContent = "$ ";
      var span = document.createElement("span");
      span.appendChild(document.createTextNode(""));
      span.appendChild(Object.assign(document.createElement("span"), { className: "term-cursor" }));
      node.appendChild(p);
      node.appendChild(span);
      pre.appendChild(node);
      var j = 0;
      (function tick() {
        if (j <= cmd.length) { span.firstChild.textContent = cmd.slice(0, j); j++; setTimeout(tick, speed); }
        else { span.replaceChild(document.createElement("span"), span.firstChild); if (done) done(); }
      })();
    }
    function typed(label, fn, done) {
      prompt(label, function () {
        setTimeout(function () {
          var text;
          try { text = fn(); } catch (err) { text = "error: " + err.message; }
          outMain(text, "var(--live)", function () { setTimeout(done, cmdWait); });
        }, cmdWait);
      });
    }
    function run() {
      var steps = [
        { cmd: "bradc-cli saxpy.bvbs -o saxpy.bvbc -d",
          out: function () { return window.BradWasm.call("brad_wasm_assemble").out; } },
        { cmd: "bvrt saxpy.bvbc",
          out: function () { return window.BradWasm.call("brad_wasm_run").out; } },
        { cmd: "bradgdb saxpy.bvbc -b 4",
          out: function () { return window.BradWasm.call("brad_wasm_gdb").out; } },
        { cmd: "ctest --test-dir build",
          out: "100% tests passed, 29 tests out of 29\nBradVector platform · green" }
      ];
      var i = 0;
      var finalLine =
        "\n◼ live in your browser — bradvector.wasm compiled from the repo's bradc.c + bvrt.c, " +
        "executing just now in this tab.\n◼ the `ctest` line above is CI output captured from the repo.";
      function next() {
        if (i >= steps.length) { outMain(finalLine, "var(--orbit-muted)", null); return; }
        var s = steps[i++];
        typed(s.cmd, function () {
          return typeof s.out === "function" ? s.out() : s.out;
        }, next);
      }
      next();
    }
    window.BradWasm.load().then(function () {
      bradAsciiBanner(pre, "block");
      run();
    }, function () {
      if (window.BradTerminal) window.BradTerminal(host, fallback, { speed: 1 });
      else outMain("live loop unavailable — showing recorded session", "var(--orbit-muted)", null);
    });
  };
})();

/* One service worker for 37 doors. The cache version is the generated facts
   stamp, so a content change busts it without a hand-typed number anywhere. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1') return;
  function register(v) {
    navigator.serviceWorker.register('/sw.js?v=' + encodeURIComponent(v) + '-b2',
      { scope: '/' }).catch(function () {});
  }
  if (!window.fetch) { register('fallback'); return; }
  fetch('/assets/facts.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (f) { register(f && f.generated_utc ? f.generated_utc : 'fallback'); })
    .catch(function () { register('fallback'); });
})();

/* Sixteenth birthday banner — live 20 to 25 December 2026 only, dismissible,
   removed by this date gate afterwards. Delete this block and the
   .birthday-banner rules in style.css once the window has passed. */
(function () {
  var now = new Date();
  var start = new Date(2026, 11, 20);
  var end = new Date(2026, 11, 26);
  if (now < start || now >= end) return;
  try { if (localStorage.getItem('bdBirthday2026')) return; } catch (e) {}
  var bar = document.createElement('div');
  bar.className = 'birthday-banner';
  bar.setAttribute('role', 'note');
  bar.innerHTML =
    '<div class="container bb-inner">' +
    '<span class="bb-mark">20.12</span>' +
    '<p><strong>Sixteen today.</strong> From fourteen in Kisumu to receipts in public. ' +
    '<a href="/founder">The road from fourteen →</a></p>' +
    '<button type="button" class="bb-close" aria-label="Dismiss birthday banner">✕</button>' +
    '</div>';
  document.body.appendChild(bar);
  document.body.style.paddingTop = bar.offsetHeight + 'px';
  var close = bar.querySelector('.bb-close');
  if (close) close.addEventListener('click', function () {
    document.body.style.paddingTop = '';
    bar.remove();
    try { localStorage.setItem('bdBirthday2026', 'dismissed'); } catch (e) {}
  });
})();