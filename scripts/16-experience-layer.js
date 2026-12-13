(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = document.createElement("div");
  progress.className = "hn-reading-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  document.body.append(progress);

  const progressBar = progress.firstElementChild;
  let ticking = false;
  const updateProgress = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, fraction))})`;
      ticking = false;
    });
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  const revealItems = [
    ...document.querySelectorAll("main > section:not(.bc-broker-marquee)"),
    ...document.querySelectorAll(".partner-card, .bc-edu-card, .bc-beginner-notes-grid article, .bc-flow-formula, .bk-arc-tablewrap")
  ];
  revealItems.forEach((item, index) => {
    item.dataset.hnReveal = "";
    item.style.setProperty("--hn-delay", `${Math.min(index % 4, 3) * 75}ms`);
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("hn-is-visible"));
    return;
  }

  document.documentElement.classList.add("hn-reveal-ready");
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("hn-is-visible");
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  revealItems.forEach((item) => observer.observe(item));
})();
