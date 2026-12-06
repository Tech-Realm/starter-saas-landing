/* Progressive enhancement: theme toggle, mobile menu, scroll reveals, pricing toggle, waitlist form. */
(function () {
  "use strict";
  var L = window.PWLogic;
  var C = window.CONTENT;
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* theme */
  var tt = document.querySelector("[data-theme-toggle]");
  if (tt) tt.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    tt.setAttribute("aria-pressed", String(next === "dark"));
    try { localStorage.setItem("tpl-theme", next); } catch (e) {}
  });
  if (tt) tt.setAttribute("aria-pressed", String(root.getAttribute("data-theme") === "dark"));

  /* mobile menu */
  var mb = document.querySelector("[data-menu-button]");
  var nav = document.getElementById("site-nav");
  if (mb && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      mb.setAttribute("aria-expanded", String(open));
      mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    mb.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); mb.focus(); } });
  }

  /* header gets a hairline once the page scrolls */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* scroll reveals: elements start visible; the .js class plus .pre hides them only when we can show them again */
  var items = [].slice.call(document.querySelectorAll("[data-reveal]"));
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("in");
      else { el.classList.add("pre"); io.observe(el); }
    });
  }

  /* pricing toggle */
  var toggle = document.querySelector("[data-billing]");
  if (toggle && C) {
    var cur = C.pricing.currency;
    var apply = function (cycle) {
      toggle.setAttribute("data-cycle", cycle);
      [].forEach.call(toggle.querySelectorAll("[data-cycle-btn]"), function (b) {
        var on = b.getAttribute("data-cycle-btn") === cycle;
        b.setAttribute("aria-checked", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      C.pricing.plans.forEach(function (plan) {
        var p = L.priceFor(plan, cycle, cur);
        var card = document.querySelector('[data-plan="' + plan.id + '"]');
        if (!card) return;
        card.querySelector("[data-price]").textContent = p.label;
        card.querySelector("[data-per]").textContent = p.per;
        card.querySelector("[data-billed]").textContent = p.billed;
      });
    };
    toggle.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cycle-btn]");
      if (b) apply(b.getAttribute("data-cycle-btn"));
    });
    toggle.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var next = toggle.getAttribute("data-cycle") === "yearly" ? "monthly" : "yearly";
      apply(next);
      toggle.querySelector('[data-cycle-btn="' + next + '"]').focus();
    });
    apply("monthly");
  }

  /* waitlist form: validates, then shows the payload it WOULD send. No network request is made. */
  var form = document.querySelector("[data-waitlist]");
  if (form && C) {
    var out = form.parentNode.querySelector("[data-result]");
    var status = form.querySelector("[data-status]");
    var setErr = function (name, msg) {
      var f = form.elements[name];
      var slot = form.querySelector('[data-error="' + name + '"]');
      if (slot) slot.textContent = msg || "";
      if (f) { if (msg) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid"); }
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var res = L.validateSignup({ email: form.elements.email.value, size: form.elements.size.value }, C.cta.sizes);
      setErr("email", res.errors.email);
      setErr("size", res.errors.size);
      if (!res.ok) {
        status.textContent = "Fix the highlighted field and try again.";
        var first = form.querySelector("[aria-invalid]");
        if (first) first.focus();
        return;
      }
      /*
       * SEAM: send the payload to your own endpoint here. Example:
       *   fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(res.payload) })
       * then add that origin to connect-src in the CSP meta tags and in _headers.
       */
      status.textContent = "Template mode: nothing was sent. This is the request body it would post.";
      out.querySelector("pre").textContent = "POST /api/waitlist\n" + JSON.stringify(res.payload, null, 2);
      out.hidden = false;
    });
    form.addEventListener("input", function (e) {
      if (e.target.name) setErr(e.target.name, "");
    });
  }
})();
