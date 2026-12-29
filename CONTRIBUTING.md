# Contributing to Vidsola

Clone this repository and load `extension/` directly as an unpacked extension. No package manager, transpiler or generated bundle is required. After editing a content script, stylesheet or manifest, reload the extension in the browser and refresh your YouTube tab.

## Add a visibility rule

For example, to offer a switch that hides YouTube's channel watermark, add this entry to the `hidePlayer` group in [settings.js](extension/settings.js).

```js
{ key: "watermark", defaultValue: false }
```

Add the same message key to every file in [the locale directory](extension/_locales/). Translate the message, keeping the key unchanged.

```json
"watermark": { "message": "Channel watermark" }
```

Add a scoped rule to [filters.css](extension/filters.css) after checking the selector on a current video.

```css
html[data-vidsola~="watermark"] #movie_player .ytp-watermark {
  display: none !important;
}
```

The registry supplies defaults to both the popup and the content script. The popup builds and saves the control, and the content script mirrors enabled booleans to the root element. A new CSS filter needs no storage or event code. Keys are persistent, so keep them stable across releases.

## Translate the popup

Copy `extension/_locales/en/messages.json` into a new supported Chrome locale directory. Translate the plain text, keep the keys and add the native language name to `languages` in [popup.js](extension/popup.js). For regional locales, extend the automatic language resolution there as well. Keep the extension description within Chrome's 132-character limit.

## Before opening a pull request

Describe the user-visible change. For layout fixes, include the viewport size, language, player mode, steps and a cropped image if useful. Omit private account details. Check the affected page manually, toggle the feature off and verify the original layout returns. For keyboard changes also check search, comments, volume and navigation between videos.

Keep permissions narrow and all executable code in the package. Discuss new permissions or external services in an issue before implementing them.

## Release

From the repository root, run `python tools/package.py` with Python 3.9 or newer. It reads the version from the manifest and writes a ZIP under `dist/`. The extension is usable without Python. Release tags use the form `v1.1.0`.
