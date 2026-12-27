(() => {
  const track = document.getElementById("editCollectionTrack");
  const previous = document.querySelector(".edit-carousel-previous");
  const next = document.querySelector(".edit-carousel-next");
  if (!track || !previous || !next) return;

  function updateArrows() {
    const maxScroll = track.scrollWidth - track.clientWidth;
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll - 2;
  }

  function move(direction) {
    const card = track.querySelector(".edit-card");
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
    window.setTimeout(updateArrows, 350);
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
})();
