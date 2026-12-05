/** Keeps the reading progress bar and the "On this page" list in step with scrolling. */
class PageScroll {
  constructor(bar, toc, hero) {
    this.bar = bar;
    this.toc = toc;
    this.hero = hero;
    this.links = Array.from(toc.querySelectorAll("a"));
    this.sections = this.links.map((link) => document.querySelector(link.getAttribute("href")));
  }

  mount() {
    window.addEventListener("scroll", () => this.update(), { passive: true });
    window.addEventListener("resize", () => this.update());
    this.update();
  }

  update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    this.bar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    // The side list only appears once the hero has mostly scrolled away.
    this.toc.classList.toggle("show", this.hero.getBoundingClientRect().bottom < 120);
    // The current section is the last one whose top has passed the upper third.
    const line = window.innerHeight / 3;
    let current = 0;
    this.sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) current = i; });
    this.links.forEach((link, i) => link.classList.toggle("on", i === current));
  }
}
