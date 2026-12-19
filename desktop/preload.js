/* What the game's page may ask of the desktop app: window.desktop (public/shell/desktop.js uses it). A page opened in
 * a browser has no window.desktop, and the game is the web version there. Nothing else of the computer is open to the
 * page: it cannot read or write files, start programs or reach the network through this. */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  /** Ends the game (the server writes every story down first). */
  quit: () => ipcRenderer.send('desktop:quit'),
  /** Full screen on or off (no word: the other way round). Resolves to whether it is full screen now. */
  fullScreen: (on) => ipcRenderer.invoke('desktop:fullscreen', on),
  isFullScreen: () => ipcRenderer.invoke('desktop:is-fullscreen'),
  /** fn(on) whenever the window goes full screen or back (F11 does it too). */
  onFullScreen: (fn) => ipcRenderer.on('desktop:fullscreen', (_e, on) => fn(!!on)),
  /** Opens the mods folder in the computer's file browser. */
  openMods: () => ipcRenderer.invoke('desktop:open-mods'),
});
