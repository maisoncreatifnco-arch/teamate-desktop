// TeaMate desktop: a small window around https://tea.creatif.lu/app/
// The app itself lives on the website, so every website update reaches the desktop app too.
const { app, BrowserWindow, shell, Menu, clipboard, dialog } = require("electron");

const HOME = "https://tea.creatif.lu/app/?source=desktop";
// Pages allowed inside the window: TeaMate itself, its sign-in service and Google sign-in.
const INSIDE = [/^https:\/\/tea\.creatif\.lu\/app(\/|$)/, /^https:\/\/qhpwchjbmrvurbkjdabs\.supabase\.co\//, /^https:\/\/accounts\.google\.com\//, /^https:\/\/accounts\.youtube\.com\//];
const inside = url => INSIDE.some(r => r.test(url));
// A plain Chrome user agent, so Google sign-in treats the window like a normal browser.
const UA = `Mozilla/5.0 (${process.platform === "darwin" ? "Macintosh; Intel Mac OS X 10_15_7" : process.platform === "win32" ? "Windows NT 10.0; Win64; x64" : "X11; Linux x86_64"}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome.split(".")[0]}.0.0.0 Safari/537.36`;

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 480, height: 860, minWidth: 360, minHeight: 560,
    title: "TeaMate", backgroundColor: "#F6F1E7", autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.webContents.setUserAgent(UA);
  win.loadURL(HOME);
  // Links to anything else (shop, WhatsApp, email) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (inside(url)) { win.loadURL(url); } else if (/^(https?|mailto):/.test(url)) { shell.openExternal(url); }
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!inside(url)) { e.preventDefault(); if (/^(https?|mailto):/.test(url)) shell.openExternal(url); }
  });
}

// Email sign-in links open in the normal browser. This menu item signs in the desktop app instead:
// copy the link from the email, then choose Account > Sign in with copied email link.
function openCopiedLink() {
  const url = (clipboard.readText() || "").trim();
  if (/^https:\/\/qhpwchjbmrvurbkjdabs\.supabase\.co\/auth\/v1\/verify\?/.test(url) || /^https:\/\/tea\.creatif\.lu\/app\//.test(url)) {
    win.loadURL(url);
  } else {
    dialog.showMessageBox(win, { type: "info", message: "Copy the sign-in link first", detail: "In the TeaMate email, right-click the sign-in button, choose Copy Link, then try again." });
  }
}

const isMac = process.platform === "darwin";
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(isMac ? [{ role: "appMenu" }] : []),
  { label: "Account", submenu: [
    { label: "Sign in with copied email link", accelerator: "CmdOrCtrl+Shift+L", click: openCopiedLink },
    { type: "separator" },
    { label: "Open TeaMate in browser", click: () => shell.openExternal("https://tea.creatif.lu/app/") },
    ...(isMac ? [] : [{ type: "separator" }, { role: "quit" }])
  ] },
  { role: "editMenu" },
  { label: "View", submenu: [{ label: "Home", accelerator: "CmdOrCtrl+H", click: () => win.loadURL(HOME) }, { role: "reload" }, { type: "separator" }, { role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { role: "togglefullscreen" }] },
  { role: "windowMenu" }
]));

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(createWindow);
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  app.on("window-all-closed", () => { if (!isMac) app.quit(); });
}
