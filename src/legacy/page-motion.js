// อนิเมชันหน้า HTML เดิม แยกจากส่วน React ของเมือง
(() => {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = preference.matches;
  // ใช้การตั้งค่าลดการเคลื่อนไหวของเครื่อง โดยไม่แสดงปุ่มควบคุมบนหน้าเว็บ
  function syncMotion() {
    document.body.classList.toggle("motion-paused", paused);
  }
  preference.addEventListener("change", (e) => {
    paused = e.matches;
    syncMotion();
  });
  syncMotion();

  const scrollCue = document.createElement("a");
  scrollCue.className = "hero-scroll";
  scrollCue.href = "#city";
  scrollCue.textContent = "SCROLL TO EXPLORE";
  document.querySelector(".hero-content").append(scrollCue);
  // Keep every original text node, including whitespace, unchanged in value.
  document.querySelectorAll("h1,h2").forEach((heading) => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    nodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((word) => {
        if (!word || /^\s+$/.test(word)) {
          fragment.append(document.createTextNode(word));
          return;
        }
        const span = document.createElement("span");
        span.className = "motion-word";
        span.textContent = word;
        span.style.setProperty("--word-index", index++);
        fragment.append(span);
      });
      node.replaceWith(fragment);
    });
    if (heading.tagName === "H2")
      heading
        .querySelector(".motion-word:last-child")
        ?.classList.add("outline-word");
  });
  const headings = document.querySelectorAll("h1,h2");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("words-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    headings.forEach((h) => observer.observe(h));
  } else headings.forEach((h) => h.classList.add("words-visible"));

  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll(".project-media").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (paused) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty(
          "--tilt-x",
          `${((event.clientX - r.left) / r.width - 0.5) * 8}deg`,
        );
        card.style.setProperty(
          "--tilt-y",
          `${(0.5 - (event.clientY - r.top) / r.height) * 6}deg`,
        );
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
    document.querySelectorAll(".button").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        if (paused) return;
        const r = button.getBoundingClientRect();
        button.style.setProperty(
          "--magnetic-x",
          `${(event.clientX - r.left - r.width / 2) * 0.1}px`,
        );
        button.style.setProperty(
          "--magnetic-y",
          `${(event.clientY - r.top - r.height / 2) * 0.15}px`,
        );
      });
      button.addEventListener("pointerleave", () => {
        button.style.setProperty("--magnetic-x", "0px");
        button.style.setProperty("--magnetic-y", "0px");
      });
    });
  }
  let lastScroll = window.scrollY,
    queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - lastScroll) > 4) {
          document
            .querySelector("#siteHeader")
            .classList.toggle(
              "header-away",
              y > 180 &&
                y > lastScroll &&
                !document.querySelector("#navMenu").classList.contains("open"),
            );
          lastScroll = y;
        }
        queued = false;
      });
    },
    { passive: true },
  );
})();
