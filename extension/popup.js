(() => {
  const { defaults, groups, steps } = globalThis.VIDSOLA;
  const languages = { en: "English", ru: "Русский", es: "Español" };
  const form = document.querySelector("form");
  const controls = form.elements;
  const error = document.getElementById("error");
  const status = document.getElementById("status");
  const player = document.getElementById("player");
  const sections = document.getElementById("groups");

  for (const [code, name] of Object.entries(languages)) {
    const option = new Option(name, code);
    option.lang = code;
    controls.language.add(option);
  }

  function buildSteps() {
    const field = document.createElement("fieldset");
    field.id = "steps";
    field.dataset.label = "step";
    for (const seconds of steps) {
      const row = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "step";
      input.value = seconds;
      const label = document.createElement("span");
      label.dataset.seconds = seconds;
      row.append(input, label);
      field.append(row);
    }
    return field;
  }

  for (const { id, items } of groups) {
    if (id === "header") continue; // The master switch stays outside #options.
    const group = id === "player" ? player : document.createElement("details");
    if (group !== player) {
      group.name = "visibility";
      group.open = !sections.childElementCount;
      const summary = document.createElement("summary");
      summary.dataset.message = id;
      group.append(summary);
      sections.append(group);
    }

    for (const { key, hint } of items) {
      if (key === "step") {
        group.append(buildSteps());
        continue;
      }
      const row = document.createElement("label");
      row.className = "row";
      const label = document.createElement("span");
      label.dataset.message = key;
      row.append(label);
      if (key === "arrows") {
        const keys = document.createElement("span");
        keys.className = "keys";
        keys.setAttribute("aria-hidden", "true");
        for (const arrow of ["←", "→"]) {
          const keycap = document.createElement("kbd");
          keycap.textContent = arrow;
          keys.append(keycap);
        }
        row.append(keys);
      }
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = key;
      if (group === player) input.setAttribute("role", "switch");
      row.append(input);
      group.append(row);
      if (hint) {
        const note = document.createElement("p");
        note.id = hint;
        note.dataset.message = hint;
        input.setAttribute("aria-describedby", hint);
        group.append(note);
      }
    }
  }

  let message = key => chrome.i18n.getMessage(key);

  function updateState() {
    controls.options.disabled = !controls.enabled.checked;
    controls.steps.disabled = !controls.arrows.checked;
    status.textContent = message(controls.enabled.checked ? "on" : "off");
  }

  function showError(key) {
    error.textContent = message(key);
    error.hidden = false;
  }

  // Chrome chooses the manifest language. A manual popup override reads
  // the same plain-text messages directly from the installed extension.
  async function localize(language) {
    let code = Object.hasOwn(languages, language) ? language : "auto";
    let catalog;
    if (code !== "auto") {
      try {
        const response = await fetch(chrome.runtime.getURL(`_locales/${code}/messages.json`));
        if (!response.ok) throw new Error();
        catalog = await response.json();
      } catch {
        code = "auto";
        showError("languageError");
      }
    }
    const browser = chrome.i18n.getUILanguage().split("-")[0];
    document.documentElement.lang = code === "auto"
      ? (Object.hasOwn(languages, browser) ? browser : "en")
      : code;
    controls.language.value = code;
    message = key => catalog?.[key]?.message ?? chrome.i18n.getMessage(key);
    for (const node of document.querySelectorAll("[data-message]")) {
      node.textContent = message(node.dataset.message);
    }
    for (const node of document.querySelectorAll("[data-label]")) {
      node.setAttribute("aria-label", message(node.dataset.label));
    }
    for (const node of document.querySelectorAll("[data-seconds]")) {
      node.textContent = node.dataset.seconds + " " + message("seconds");
    }
    updateState();
    return code === language;
  }

  async function load() {
    const values = await chrome.storage.local.get({ ...defaults, language: "auto" });
    for (const key of Object.keys(defaults)) {
      if (key === "step") controls.step.value = String(values.step);
      else controls[key].checked = values[key];
    }
    await localize(values.language);
    form.hidden = false;
  }

  function readFailed() {
    form.hidden = true;
    showError("readError");
  }

  form.addEventListener("change", async ({ target }) => {
    const key = target.name;
    const value = target.type === "checkbox" ? target.checked :
      key === "step" ? Number(target.value) : target.value;
    error.hidden = true;
    updateState();
    try {
      if (key === "language") {
        target.disabled = true;
        if (!await localize(value)) return;
      }
      await chrome.storage.local.set({ [key]: value });
    } catch {
      try {
        await load();
        showError("saveError");
      } catch {
        readFailed();
      }
    } finally {
      if (key === "language") target.disabled = false;
    }
  });

  load().catch(readFailed);
})();
