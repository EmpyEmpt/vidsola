(() => {
  "use strict";
  const { defaults, steps } = globalThis.VIDSOLA;
  const widget = [
    "input", "textarea", "select", "[contenteditable]:not([contenteditable=false])",
    "[role=textbox]", "[role=combobox]", "[role=searchbox]", "[role=dialog]",
    "[role=menu]", "[role=tablist]", "[role=listbox]", "[role=radiogroup]",
    "[role=tree]", "[role=grid]", "[role=spinbutton]", "[role=slider]:not(.ytp-progress-bar)",
    ".ytp-popup", ".ytp-volume-panel", "ytd-popup-container"
  ].join(", ");

  // Direct media seeks bypass YouTube's native feedback. Show the resulting
  // timestamp briefly without moving the video or stealing keyboard focus.
  let hideFeedback;
  const feedback = document.createElement("span");
  feedback.className = "vidsola-seek-time";
  feedback.setAttribute("aria-hidden", "true");
  function showTime(player, time, delta) {
    const seconds = Math.floor(time + 0.00001);
    const pad = n => String(n).padStart(2, "0");
    const hours = Math.floor(seconds / 3600);
    const stamp = (hours ? hours + ":" : "") + pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60);
    feedback.textContent = delta > 0 ? stamp + "  →" : "←  " + stamp;
    if (feedback.parentNode !== player) player.append(feedback);
    clearTimeout(hideFeedback);
    hideFeedback = setTimeout(() => feedback.remove(), 650);
  }

  // Capture before the site's shortcuts so one keypress produces one seek.
  // Leave editors, menu navigation, volume sliders and other widgets alone.
  function seek(event, prefs) {
    if (!prefs.enabled || !prefs.arrows || location.pathname !== "/watch" ||
        event.defaultPrevented || event.isComposing || event.altKey || event.metaKey ||
        event.ctrlKey || event.shiftKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;

    const path = event.composedPath().filter(node => node instanceof Element);
    const target = path[0];
    if (!target || target.isContentEditable || path.some(el => el.matches(widget))) return;
    const player = document.querySelector("ytd-watch-flexy:not([hidden]) #movie_player");
    if (!player || player.matches(".ad-showing, .ad-interrupting, .ytp-player-minimized") ||
        player.querySelector('.ytp-settings-menu[aria-hidden="false"]')) return;
    // The playback controls often retain focus after a click. Keep the
    // timeline seekable, while respecting navigation in unrelated controls.
    if (!player.contains(target) && path.some(el =>
      el.matches('button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"]')
    )) return;

    const video = player.querySelector("video.html5-main-video");
    if (!video || !video.readyState || video.error) return;
    const bounds = player.getBoundingClientRect();
    if (!bounds.width || bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    let start = 0, end = video.duration;
    if (player.classList.contains("ytp-live") || !Number.isFinite(end)) {
      const ranges = video.seekable;
      if (!ranges.length) return;
      start = ranges.start(0);
      end = ranges.end(ranges.length - 1);
    }
    const step = steps.includes(prefs.step) ? prefs.step : defaults.step;
    const delta = event.key === "ArrowRight" ? step : -step;
    event.preventDefault();
    event.stopImmediatePropagation();
    video.currentTime = Math.max(start, Math.min(end, video.currentTime + delta));
    if (!player.classList.contains("ytp-live")) showTime(player, video.currentTime, delta);
  }


  globalThis.VIDSOLA.seek = seek;
})();
