/** Page wiring: footer year, training tabs and the hero animation. */
(() => {
  document.getElementById("y").textContent = new Date().getFullYear();
  new StageTabs(document.querySelector(".stage-tabs"), document.querySelectorAll(".phase-card")).mount();

  const canvas = document.getElementById("flow");
  const pause = document.getElementById("pause");
  if (!canvas.getContext("2d")) {
    console.warn("Canvas 2D is unavailable; hero animation disabled.");
    return;
  }

  const renderer = new FlowRenderer(canvas, new FlowField(FLOW_CONFIG));
  // Respect the reduced-motion preference: start paused on a still frame.
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;

  const sync = () => {
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-pressed", String(paused));
    if (paused || !visible) renderer.stop();
    else renderer.start();
  };

  pause.addEventListener("click", () => { paused = !paused; sync(); });
  window.addEventListener("resize", () => renderer.resize());
  // Stop drawing once the hero scrolls out of view.
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);

  renderer.resize();
  sync();
})();
