(() => {
  // IDs and keys double as message names in _locales. Only feature settings
  // belong here. The language selector is local to the popup.
  const groups = [
    { id: "header", items: [
      { key: "enabled", defaultValue: true }
    ] },
    { id: "player", items: [
      { key: "tall", defaultValue: true },
      { key: "arrows", defaultValue: true },
      { key: "step", defaultValue: 5 },
      { key: "autoplay", defaultValue: true }
    ] },
    { id: "hideSite", items: [
      { key: "shorts", defaultValue: true },
      { key: "home", defaultValue: false },
      { key: "explore", defaultValue: true },
      { key: "more", defaultValue: true },
      { key: "notices", defaultValue: true },
      { key: "search", defaultValue: true },
      { key: "mixes", defaultValue: false }
    ] },
    { id: "hideWatch", items: [
      { key: "sidebar", defaultValue: true, hint: "sidebarHint" },
      { key: "related", defaultValue: true },
      { key: "chat", defaultValue: true },
      { key: "playlist", defaultValue: true },
      { key: "comments", defaultValue: false },
      { key: "commerce", defaultValue: true }
    ] },
    { id: "hidePlayer", items: [
      { key: "endWall", defaultValue: true },
      { key: "endCards", defaultValue: true },
      { key: "hints", defaultValue: true }
    ] }
  ];

  const defaults = Object.fromEntries(groups.flatMap(({ items }) =>
    items.map(({ key, defaultValue }) => [key, defaultValue])
  ));
  globalThis.VIDSOLA = { groups, defaults, steps: [5, 10, 15, 30] };
})();
