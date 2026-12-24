(() => {
  const carousel = document.querySelector(".atelier-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".atelier-carousel-viewport");
  const slides = Array.from(carousel.querySelectorAll(".atelier-slide"));
  const dots = Array.from(carousel.querySelectorAll(".atelier-carousel-dots button"));
  const previous = carousel.querySelector(".previous");
  const next = carousel.querySelector(".next");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let timer;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === current;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.tabIndex = isActive ? 0 : -1;
    });
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === current;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", String(isActive));
    });
  }

  function stopRotation() {
    window.clearInterval(timer);
    timer = undefined;
  }

  function startRotation() {
    stopRotation();
    if (!reducedMotion.matches) timer = window.setInterval(() => showSlide(current + 1), 5500);
  }

  previous.addEventListener("click", () => { showSlide(current - 1); startRotation(); });
  next.addEventListener("click", () => { showSlide(current + 1); startRotation(); });
  dots.forEach((dot, index) => dot.addEventListener("click", () => { showSlide(index); startRotation(); }));
  viewport.addEventListener("mouseenter", stopRotation);
  viewport.addEventListener("mouseleave", startRotation);
  viewport.addEventListener("focusin", stopRotation);
  viewport.addEventListener("focusout", (event) => {
    if (!viewport.contains(event.relatedTarget)) startRotation();
  });
  document.addEventListener("visibilitychange", () => document.hidden ? stopRotation() : startRotation());
  reducedMotion.addEventListener?.("change", startRotation);
  showSlide(0);
  startRotation();
})();
