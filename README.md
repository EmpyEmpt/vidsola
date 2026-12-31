# Vidsola for YouTube

<img align="right" width="290" alt="Vidsola popup showing theater mode, seek intervals, autoplay and visibility options" src="docs/popup.png">

Make theater mode fill your browser tab. Seek with **←** and **→** without moving the page sideways. Choose which parts of YouTube to hide.

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/hkdjgmolpjpgcbeneokfepllbnjekdfe) · [Download ZIP](https://github.com/EmpyEmpt/vidsola/releases/latest) · [Contribute](CONTRIBUTING.md) · [Privacy](PRIVACY.md)

### Install from source

1. Download the **vidsola** release ZIP and extract it into a folder you can keep. If you cloned this repo, use the `extension` directory directly.
2. Open **Manage extensions** in desktop Chrome or Dia. Turn on **Developer mode**, then choose **Load unpacked**.
3. Pick the folder containing `manifest.json`. Refresh open YouTube tabs and pin Vidsola to the toolbar.

Use Chromium 120 or newer. For a local update, replace the files in the same folder, click **Reload** on the extension card and refresh YouTube. Keep the folder in place to preserve the extension ID and preferences.

### Watch

- Press **T** on a video to enter theater mode. The player fills the tab and keeps the original aspect ratio. Move to the top edge, press **/** or scroll down to reach the search bar.
- Choose **5, 10, 15 or 30 seconds** per arrow press. A brief timestamp shows where you landed. Text editing, volume controls and modified shortcuts keep their usual behavior.
- Keep your Home feed and comments, hide Shorts and recommendations, or set your own combination. To bring back just the playlist or chat, first uncheck **Entire sidebar**.
- Choose **English**, **Español**, **Русский** or **Auto** in the popup. The extension name in the browser follows the browser language.

Vidsola turns off autoplay using YouTube's own switch. YouTube may remember that setting. To turn it back on, disable the autoplay rule in Vidsola, then enable autoplay in the player.

<br clear="right">

### How it works

The extension runs only on desktop `www.youtube.com`. It changes the page locally. It does not block requests, redirect links or prevent opening Shorts directly. Embedded players, mobile YouTube and the native apps are outside its scope.

| File in [extension/](extension/) | What to change |
| --- | --- |
| [settings.js](extension/settings.js) | Toggles, groups, defaults and seek intervals |
| [filters.css](extension/filters.css) | Which parts of the site a toggle hides |
| [watch.css](extension/watch.css) | Theater sizing, header and horizontal scrolling |
| [seek.js](extension/seek.js) | Keyboard handling, seek bounds and feedback |
| [watch.js](extension/watch.js) | Settings updates, navigation and autoplay |
| [popup.js](extension/popup.js) and [_locales](extension/_locales/) | Controls and translations |

Plain JavaScript and CSS. No build step or runtime dependencies. [Add a filter or a language](CONTRIBUTING.md) or [report a layout change](https://github.com/EmpyEmpt/vidsola/issues/new).

[MIT license](LICENSE). Vidsola is an independent project. YouTube is a trademark of Google LLC.
