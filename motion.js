(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress line and current-section highlight.
  const bar = document.createElement("div");
  bar.className = "scroll-bar";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const links = [...document.querySelectorAll('nav a[href^="#"]:not(.brand)')];
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const current = links.filter((a) => document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 3).pop();
    links.forEach((a) => a.setAttribute("aria-current", String(a === current)));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (still) return;

  // Fade blocks up as they come into view. They stay visible if this script never runs.
  const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      observer.unobserve(target);
      target.style.opacity = "";
      target.animate(
        [{ opacity: 0, translate: "0 28px" }, {}],
        { duration: 600, delay: i * 90, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
      );
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".hero > *, .project, .role, .education-row, .devbox, main > h1, .lead, .card, .stat")
    .forEach((el) => { el.style.opacity = "0"; observer.observe(el); });

  // Project cards tilt towards the mouse.
  document.querySelectorAll(".project").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  // Figures bump when they change.
  document.querySelectorAll(".stat strong").forEach((value) => {
    new MutationObserver(() => value.animate([{ scale: 1.18 }, { scale: 1 }], 300))
      .observe(value, { childList: true });
  });

  // Typed list of what I build.
  const typed = document.querySelector(".typed b");
  if (typed) {
    const words = ["Flutter apps", "Android apps", "Python tools", "web experiences"];
    let word = 0, length = words[0].length, step = -1;
    const tick = () => {
      length += step;
      typed.textContent = words[word].slice(0, length);
      let wait = step > 0 ? 90 : 45;
      if (length === 0) { step = 1; word = (word + 1) % words.length; }
      else if (length === words[word].length) { step = -1; wait = 1600; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 1600);
  }
})();
