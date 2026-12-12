(function () {
  "use strict";

  // ---------- Mobile nav ----------
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  // ---------- Active section in nav ----------
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navAnchors
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navAnchors.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { rev.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Animated bars ----------
  var bars = document.querySelectorAll(".bar[data-w]");
  if (bars.length) {
    var setW = function (b) { b.style.width = b.getAttribute("data-w") + "%"; };
    if ("IntersectionObserver" in window) {
      var bo = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { setW(e.target); bo.unobserve(e.target); } }); }, { threshold: .3 });
      bars.forEach(function (b) { bo.observe(b); });
    } else bars.forEach(setW);
  }

  // ---------- News: show more ----------
  var moreNews = document.getElementById("more-news");
  if (moreNews) {
    moreNews.addEventListener("click", function () {
      var hidden = document.querySelectorAll(".news li.hidden");
      var expanded = moreNews.getAttribute("data-expanded") === "1";
      document.querySelectorAll(".news li[data-old]").forEach(function (li) {
        li.classList.toggle("hidden", expanded);
      });
      moreNews.setAttribute("data-expanded", expanded ? "0" : "1");
      moreNews.textContent = expanded ? "Show older news ↓" : "Show less ↑";
      if (!hidden.length && !expanded) return;
    });
  }


  // ---------- Theme toggle ----------
  var root = document.documentElement, tbtn = document.getElementById("theme-toggle");
  function setTheme(t, save) {
    root.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#f6f8fc" : "#050b1f");
    if (tbtn) tbtn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
    if (save) { try { localStorage.setItem("theme", t); } catch (e) {} }
  }
  setTheme(root.getAttribute("data-theme") || "dark", false);
  if (tbtn) tbtn.addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light", true);
  });
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: light)");
    var onSys = function (e) { var saved = null; try { saved = localStorage.getItem("theme"); } catch (x) {} if (!saved) setTheme(e.matches ? "light" : "dark", false); };
    if (mq.addEventListener) mq.addEventListener("change", onSys);
  }

  // ---------- Scroll progress ----------
  var bar = document.querySelector(".progress");
  if (bar) {
    var onScroll = function () {
      var d = document.documentElement;
      bar.style.width = (100 * d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight)) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Typing effect ----------
  var typer = document.getElementById("typer");
  if (typer) {
    var words = ["trustworthy generative AI.", "hallucination-aware LLMs.", "robust multimodal models.",
      "AI agents for scientific code.", "efficient tensor-train LLMs.", "foundation models for genomics."];
    if (reduce) { typer.textContent = words[0]; }
    else {
      var wi = 0, ci = 0, del = false;
      (function tick() {
        var w = words[wi];
        typer.textContent = w.slice(0, ci);
        if (!del && ci === w.length) { del = true; return setTimeout(tick, 1800); }
        if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; }
        ci += del ? -1 : 1;
        setTimeout(tick, del ? 28 : 55);
      })();
    }
  }

  // ---------- Count-up stats ----------
  function countUp(el) {
    var end = +el.getAttribute("data-count"), pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = pre + end.toLocaleString() + suf; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(end * e).toLocaleString() + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll("[data-count]").forEach(function (el) { setTimeout(function () { countUp(el); }, 400); });

  // ---------- Card spotlight ----------
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  // ---------- Hero neural-network canvas ----------
  var cv = document.getElementById("net");
  if (cv && cv.getContext && !reduce) {
    var ctx = cv.getContext("2d"), W, H, DPR, pts = [], mouse = { x: -1e4, y: -1e4 }, running = true;
    function size() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.round(Math.min(110, W * H / 14000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .8, h: Math.random() });
    }
    size(); window.addEventListener("resize", size);
    cv.parentNode.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentNode.addEventListener("pointerleave", function () { mouse.x = mouse.y = -1e4; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { running = en[0].isIntersecting; if (running) requestAnimationFrame(draw); }).observe(cv);
    var LINK = 140;
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, dm = Math.sqrt(dx * dx + dy * dy);
        if (dm < 160) { p.x += dx / dm * .8; p.y += dy / dm * .8; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, d = Math.sqrt(ex * ex + ey * ey);
          if (d < LINK) {
            var a = (1 - d / LINK) * .45;
            var L = root.getAttribute("data-theme") === "light";
            ctx.strokeStyle = "rgba(" + (L ? (p.h > .5 ? "8,145,178" : "5,150,120") : (p.h > .5 ? "34,211,238" : "0,232,189")) + "," + (L ? a * .8 : a) + ")";
            ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (dm < 200) {
          ctx.strokeStyle = "rgba(167,139,250," + (1 - dm / 200) * .6 + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = root.getAttribute("data-theme") === "light" ? (p.h > .8 ? "rgba(109,40,217,.75)" : "rgba(8,145,178,.75)") : (p.h > .8 ? "rgba(167,139,250,.9)" : "rgba(160,240,255,.85)");
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // ---------- Publications ----------
  var PUBS = window.PUBS || [];
  var statPubs = document.getElementById("stat-pubs");
  if (statPubs && PUBS.length) statPubs.textContent = PUBS.length;
  var listEl = document.getElementById("pub-list");
  var searchEl = document.getElementById("pub-search");
  var countEl = document.getElementById("pub-count");
  if (!listEl) return;

  var state = { type: "all", q: "", selected: false };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function authorsHTML(a) {
    return esc(a).replace(/(M(?:anish|\.)?\s*Bhattarai)/g, '<span class="me">$1</span>');
  }
  function matches(p) {
    if (state.selected && !p.selected) return false;
    if (state.type !== "all") {
      if (state.type === "peer" && p.type === "preprint") return false;
      if (state.type !== "peer" && p.type !== state.type) return false;
    }
    if (state.q) {
      var hay = (p.title + " " + p.authors + " " + p.venue + " " + p.year).toLowerCase();
      return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    }
    return true;
  }
  function linkHTML(p) {
    var out = [];
    if (p.url) out.push('<a href="' + esc(p.url) + '" target="_blank" rel="noopener">Paper</a>');
    if (p.arxiv && (!p.url || p.url.indexOf("arxiv.org") === -1))
      out.push('<a href="https://arxiv.org/abs/' + esc(p.arxiv) + '" target="_blank" rel="noopener">arXiv</a>');
    if (p.code) out.push('<a href="' + esc(p.code) + '" target="_blank" rel="noopener">Code</a>');
    return out.length ? '<span class="l">' + out.join("") + "</span>" : "";
  }
  function render() {
    var items = PUBS.filter(matches);
    countEl.textContent = items.length + " of " + PUBS.length + " papers";
    if (!items.length) { listEl.innerHTML = '<p class="empty">No publications match your filters.</p>'; return; }
    var html = "", year = null;
    items.forEach(function (p) {
      if (p.year !== year) { year = p.year; html += '<div class="pub-year">' + esc(year) + "</div>"; }
      var tags = "";
      if (p.award) tags += ' <span class="badge award tag">' + esc(p.award) + "</span>";
      html += '<div class="pub"><div class="t">' + esc(p.title) + "</div>" +
        '<div class="a">' + authorsHTML(p.authors) + "</div>" +
        '<div class="v">' + esc(p.venue) + tags + linkHTML(p) + "</div></div>";
    });
    listEl.innerHTML = html;
  }

  document.querySelectorAll(".seg[data-filter] button").forEach(function (b) {
    b.addEventListener("click", function () {
      var seg = b.parentNode;
      seg.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var key = seg.getAttribute("data-filter");
      if (key === "type") state.type = b.getAttribute("data-v");
      if (key === "sel") state.selected = b.getAttribute("data-v") === "1";
      render();
    });
  });
  searchEl.addEventListener("input", function () { state.q = searchEl.value.trim().toLowerCase(); render(); });
  render();
})();
