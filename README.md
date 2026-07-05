# 🧹 Keyboard Cleaning Mode

A tiny cross-platform (macOS + Windows) desktop app that **disables your keyboard**
so you can wipe it down without typing gibberish, launching apps, or triggering
shortcuts. Unlock again with the **mouse** — hold the button for 1.5 seconds — or
let the optional auto-unlock timer bring you back.

Built with [Electron](https://www.electronjs.org/) (Node.js).

## How it disables the keyboard

Electron can't install a raw hardware keyboard driver from JavaScript, so this app
combines the two mechanisms Electron does provide:

1. **Fullscreen kiosk window** that grabs focus — ordinary keystrokes land in the
   app and are swallowed (`preventDefault`), so they never reach any other program.
2. **`globalShortcut` capture** of a broad set of system combos (Cmd/Ctrl+Q/W/Tab,
   Cmd+Space, Alt+F4, etc.) so keys can't switch away or quit while you clean.

This blocks essentially all normal typing and most system shortcuts. A few OS-level
combos that the OS reserves (e.g. macOS force-quit, Ctrl+Alt+Del on Windows) cannot
be intercepted by any user-space app — that's by design, and it's your escape hatch
if anything ever goes wrong.

## Run it

```bash
npm install
npm start
```

### macOS permissions
For maximum shortcut blocking, grant your terminal (or the packaged app)
**Accessibility** permission under *System Settings → Privacy & Security →
Accessibility*. The fullscreen key-swallowing works without it; some global
shortcuts are more reliable with it.

## Build a distributable app

```bash
npm run dist
```

Produces a `.dmg` on macOS and an NSIS installer (`.exe`) on Windows in `dist/`.
Build on the target OS (or use a CI matrix) — Electron apps are packaged per-platform.

## Using it

1. Launch the app.
2. Pick an **auto-unlock timer** (Off / 30s / 60s / 2 min).
3. Click **Start Cleaning Mode** — the screen goes fullscreen and the keyboard is dead.
4. Clean your keyboard.
5. **Hold the unlock button** with the mouse for 1.5s (or wait for the timer) to exit.

## License

MIT
