const rootElement = document.documentElement;
const pageBody = document.body;
const revealItems = [...document.querySelectorAll(".reveal")];
const chapters = [...document.querySelectorAll(".chapter[data-chapter]")];
const currentChapterLabel = document.querySelector(".progress-rail__chapter b");
const menuButton = document.querySelector(".menu-button");
const chapterDrawer = document.querySelector("#chapter-drawer");
const chapterLinks = [...document.querySelectorAll("#chapter-drawer a")];
const tweaksToggle = document.querySelector(".tweaks-toggle");
const tweaksPanel = document.querySelector("#tweaks");
const tweaksClose = document.querySelector("[data-close-tweaks]");
const imageMoodSelect = document.querySelector("select[data-image-mood]");
const readingScaleSelect = document.querySelector("select[data-reading-scale]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8%", threshold: 0.06 },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if ("IntersectionObserver" in window && currentChapterLabel) {
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      const visibleChapter = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

      if (!visibleChapter) return;
      currentChapterLabel.textContent = visibleChapter.target.dataset.chapter;
    },
    { rootMargin: "-22% 0px -52%", threshold: [0, 0.16, 0.34, 0.6] },
  );

  chapters.forEach((chapter) => chapterObserver.observe(chapter));
}

let scrollFramePending = false;

const updateReadingProgress = () => {
  const availableScroll = rootElement.scrollHeight - window.innerHeight;
  const progress = availableScroll > 0 ? window.scrollY / availableScroll : 0;
  rootElement.style.setProperty("--reading-progress", String(Math.min(1, Math.max(0, progress))));
  scrollFramePending = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(updateReadingProgress);
  },
  { passive: true },
);

updateReadingProgress();

const setDrawerOpen = (isOpen) => {
  chapterDrawer.hidden = !isOpen;
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.textContent = isOpen ? "Close" : "Index";
  pageBody.style.overflow = isOpen ? "hidden" : "";
};

menuButton.addEventListener("click", () => setDrawerOpen(chapterDrawer.hidden));
chapterLinks.forEach((link) => link.addEventListener("click", () => setDrawerOpen(false)));

const setTweaksOpen = (isOpen) => {
  tweaksPanel.hidden = !isOpen;
  tweaksToggle.setAttribute("aria-expanded", String(isOpen));
};

tweaksToggle.addEventListener("click", () => setTweaksOpen(tweaksPanel.hidden));
tweaksClose.addEventListener("click", () => setTweaksOpen(false));

imageMoodSelect.addEventListener("change", (event) => {
  pageBody.dataset.imageMood = event.target.value;
});

readingScaleSelect.addEventListener("change", (event) => {
  pageBody.dataset.readingScale = event.target.value;
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!chapterDrawer.hidden) setDrawerOpen(false);
  if (!tweaksPanel.hidden) setTweaksOpen(false);
});
