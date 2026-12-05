/**
 * Turns the stacked training-phase panels into tabs. Without JavaScript all
 * panels stay visible, so no content is lost.
 */
class StageTabs {
  constructor(tabList, triggers) {
    this.tabList = tabList;
    this.tabs = Array.from(tabList.querySelectorAll("[data-stage]"));
    this.triggers = triggers; // other elements (phase cards) that also pick a stage
  }

  mount() {
    this.tabList.hidden = false;
    this.tabs.forEach((tab) => {
      const panel = this.#panel(tab);
      tab.id = `tab-${tab.dataset.stage}`;
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
    });
    [...this.tabs, ...this.triggers].forEach((element) => {
      element.addEventListener("click", () => this.select(element.dataset.stage));
    });
    this.tabList.addEventListener("keydown", (event) => this.#onKey(event));
    this.select(this.tabs[0].dataset.stage);
  }

  select(stage) {
    for (const tab of this.tabs) {
      const active = tab.dataset.stage === stage;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      this.#panel(tab).hidden = !active;
    }
  }

  /** Left and right arrows move between tabs, as screen reader users expect. */
  #onKey(event) {
    const offset = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!offset) return;
    const index = this.tabs.indexOf(event.target);
    const next = this.tabs[(index + offset + this.tabs.length) % this.tabs.length];
    this.select(next.dataset.stage);
    next.focus();
  }

  #panel(tab) {
    return document.getElementById(`panel-${tab.dataset.stage}`);
  }
}
