/** Page wiring: footer year, training tabs and the hero animation. */
(() => {
  document.getElementById("y").textContent = new Date().getFullYear();
  new StageTabs(document.querySelector(".stage-tabs"), document.querySelectorAll(".phase-card")).mount();

  new PageScroll(document.querySelector(".progress"), document.querySelector(".toc"), document.querySelector(".hero")).mount();

  const canvas = document.getElementById("entity");
  const pause = document.getElementById("pause");
  if (!canvas.getContext("2d")) {
    console.warn("Canvas 2D is unavailable; hero animation disabled.");
    return;
  }

  const renderer = new EntityRenderer(canvas, new NeuronNetwork(ENTITY_CONFIG), ENTITY_CONFIG);
  // Respect the reduced-motion preference: start paused on a finished still frame.
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  if (paused) renderer.time = 2;

  const sync = () => {
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-pressed", String(paused));
    if (paused || !visible) renderer.stop();
    else renderer.start();
  };

  pause.addEventListener("click", () => { paused = !paused; sync(); });
  document.getElementById("replay").addEventListener("click", () => { renderer.replay(); paused = false; sync(); });
  window.addEventListener("resize", () => renderer.resize());
  // Stop drawing once the hero scrolls out of view.
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);

  renderer.resize();
  sync();
})();
