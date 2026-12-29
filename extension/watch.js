(() => {
  "use strict";
  const { defaults } = globalThis.VIDSOLA;
  const root = document.documentElement;
  let prefs = { ...defaults, enabled: false };
  let timer;
  let watchedButton;
  const observer = new MutationObserver(() => syncAutoplay());

  function currentToggle() {
    if (!prefs.enabled || !prefs.autoplay || location.pathname !== "/watch") return null;
    return document.querySelector("ytd-watch-flexy:not([hidden]) #movie_player .ytp-autonav-toggle-button");
  }

  function cancelAutoplay() {
    clearTimeout(timer);
    observer.disconnect();
    watchedButton = null;
  }

  // Controls sometimes mount after navigation. Retry briefly without watching
  // the entire YouTube DOM. Never click a switch belonging to the previous video.
  function syncAutoplay(retries = 4) {
    cancelAutoplay();
    if (!prefs.enabled || !prefs.autoplay || location.pathname !== "/watch") return;
    const button = currentToggle();
    if (!button) {
      if (retries > 0) timer = setTimeout(() => syncAutoplay(retries - 1), 500);
      return;
    }
    watchedButton = button;
    observer.observe(button, { attributes: true, attributeFilter: ["aria-checked"] });
    if (button.getAttribute("aria-checked") !== "true") return;
    timer = setTimeout(() => {
      if (button !== watchedButton || button !== currentToggle()) return;
      if (button.getAttribute("aria-checked") === "true") (button.closest("button") || button).click();
    }, 140);
  }

  function positionHeader() {
    root.toggleAttribute("data-vidsola-scrolled", prefs.enabled && prefs.tall && window.scrollY > 64);
  }

  function apply() {
    const flags = Object.keys(defaults).filter(key => prefs[key] === true);
    if (prefs.enabled) root.setAttribute("data-vidsola", flags.join(" "));
    else root.removeAttribute("data-vidsola");
    positionHeader();
    syncAutoplay();
  }

  window.addEventListener("keydown", event => globalThis.VIDSOLA.seek(event, prefs), true);
  window.addEventListener("scroll", positionHeader, { passive: true });
  for (const name of ["yt-navigate-start", "pagehide"]) {
    window.addEventListener(name, cancelAutoplay, true);
  }
  for (const name of ["yt-navigate-finish", "yt-page-data-updated", "yt-player-updated",
                     "loadedmetadata", "playing", "DOMContentLoaded", "pageshow"]) {
    window.addEventListener(name, () => syncAutoplay(), true);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const [key, change] of Object.entries(changes)) {
      if (Object.hasOwn(defaults, key)) prefs[key] = change.newValue ?? defaults[key];
    }
    apply();
  });
  chrome.storage.local.get(defaults).then(values => {
    prefs = values;
    apply();
  }).catch(() => console.warn(chrome.i18n.getMessage("readError")));
})();
