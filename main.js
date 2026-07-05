const { app, BrowserWindow, ipcMain, globalShortcut } = require("electron");
const path = require("path");

let win = null;

// System shortcuts we try to swallow while cleaning so keys can't switch away,
// quit, or trigger the OS. Each is registered defensively — some combos (e.g.
// Command+Tab on macOS) can't be captured and will simply be skipped.
const BLOCKED_SHORTCUTS = [
  // macOS
  "Command+Q", "Command+W", "Command+M", "Command+H", "Command+N",
  "Command+Space", "Command+Tab", "Command+`", "Command+,",
  "Command+Option+Esc", "Command+Control+Q", "Command+Shift+Q",
  // Windows / Linux
  "Alt+F4", "Alt+Tab", "Alt+Escape", "Control+W", "Control+Escape",
  "Control+Shift+Escape", "Super",
  // Shared
  "F11",
];

function blockShortcuts() {
  for (const accel of BLOCKED_SHORTCUTS) {
    try {
      globalShortcut.register(accel, () => {}); // swallow: do nothing
    } catch {
      /* combo not registrable on this OS — ignore */
    }
  }
}

function unblockShortcuts() {
  globalShortcut.unregisterAll();
}

function createWindow() {
  win = new BrowserWindow({
    width: 900,
    height: 640,
    minWidth: 560,
    minHeight: 460,
    backgroundColor: "#0f172a",
    title: "Keyboard Cleaning Mode",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile("index.html");
  win.on("closed", () => (win = null));
}

ipcMain.handle("start-cleaning", () => {
  if (!win) return;
  win.setKiosk(true);
  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.focus();
  blockShortcuts();
});

ipcMain.handle("stop-cleaning", () => {
  unblockShortcuts();
  if (!win) return;
  win.setKiosk(false);
  win.setAlwaysOnTop(false);
  win.setVisibleOnAllWorkspaces(false);
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Failsafes: never leave shortcuts globally captured.
app.on("will-quit", unblockShortcuts);
app.on("browser-window-blur", () => {});
app.on("window-all-closed", () => {
  unblockShortcuts();
  app.quit();
});
