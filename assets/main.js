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
