(function () {
  // Nav background after scrolling past the hero top
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal-on-scroll
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    : null;
  document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  // Count-up numbers in the stats strip
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split(".")[1] || "").length;
    const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = pre + target.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (target * eased).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const nums = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); so.unobserve(e.target); } });
    }, { threshold: 0.5 });
    nums.forEach((n) => so.observe(n));
  } else nums.forEach(countUp);

  // Timeline filters
  const filters = document.querySelectorAll(".filter");
  const items = document.querySelectorAll(".tl");
  const years = document.querySelectorAll(".year");
  // An entry can belong to several types, e.g. data-type="research education"
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.toggle("active", b === btn));
      const f = btn.dataset.filter;
      items.forEach((it) => {
        const show = f === "all" || it.dataset.type.split(" ").includes(f);
        it.classList.toggle("hidden", !show);
        if (show) it.classList.add("in");
      });
      // hide year markers with no visible entries
      years.forEach((y) => {
        let n = y.nextElementSibling, any = false;
        while (n && !n.classList.contains("year")) {
          if (n.classList.contains("tl") && !n.classList.contains("hidden")) any = true;
          n = n.nextElementSibling;
        }
        y.classList.toggle("hidden", !any);
      });
      // re-alternate left/right for visible items
      let i = 0;
      items.forEach((it) => {
        if (!it.classList.contains("hidden")) it.classList.toggle("right", i++ % 2 === 1);
      });
      layoutTimeline();
    })
  );

  // Interlocking two-column timeline on wide screens (no empty gaps)
  const tlEl = document.querySelector(".timeline");
  function layoutTimeline() {
    if (!tlEl) return;
    const kids = [...tlEl.children];
    if (window.innerWidth <= 900) {
      tlEl.classList.remove("masonry");
      tlEl.style.height = "";
      kids.forEach((k) => (k.style.top = ""));
      return;
    }
    tlEl.classList.add("masonry");
    let colL = 0, colR = 0, prevTop = -Infinity;
    const STAGGER = 70, GAP = 28;
    kids.forEach((k) => {
      if (k.classList.contains("hidden")) return;
      const h = k.offsetHeight;
      if (k.classList.contains("year")) {
        const top = Math.max(colL, colR);
        k.style.top = top + "px";
        colL = colR = top + h + GAP;
        prevTop = -Infinity;
        return;
      }
      const right = k.classList.contains("right");
      const top = Math.max(right ? colR : colL, prevTop + STAGGER);
      k.style.top = top + "px";
      if (right) colR = top + h; else colL = top + h; // .tl has its own bottom padding
      prevTop = top;
    });
    tlEl.style.height = Math.max(colL, colR) + "px";
  }
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layoutTimeline, 120); });
  window.addEventListener("load", layoutTimeline);
  // Alternate left/right automatically, so entries can be added or removed in the HTML freely
  { let i = 0; items.forEach((it) => it.classList.toggle("right", i++ % 2 === 1)); }
  layoutTimeline();

  // Lightbox
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = '<img alt=""><div class="cap"></div>';
  document.body.appendChild(box);
  const bimg = box.querySelector("img"), cap = box.querySelector(".cap");
  document.querySelectorAll("[data-zoom]").forEach((el) => {
    el.addEventListener("click", () => {
      const img = el.tagName === "IMG" ? el : el.querySelector("img");
      bimg.src = img.currentSrc || img.src;
      bimg.alt = img.alt;
      cap.textContent = el.dataset.zoom || img.alt;
      box.classList.add("open");
    });
  });
  box.addEventListener("click", () => box.classList.remove("open"));
  document.addEventListener("keydown", (e) => e.key === "Escape" && box.classList.remove("open"));

  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
