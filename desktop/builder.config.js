/* How `npm run desktop:dist` packs the game into an app of its own (electron-builder), in desktop/dist/:
 * linux-unpacked/ on Linux, win-unpacked/ on Windows (build each on its own system). Such a folder is what goes up to
 * Steam: Steam does the installing and the updating, so no installer is made.
 *
 * What goes in: the game's own files as they are in the repository (server.js, server/, public/), the libraries the
 * game's server uses (package.json "dependencies", found by electron-builder itself), and this app (main.js, preload.js,
 * the icon). Nothing of the game is changed or rebuilt on the way: what plays from the repository plays here.
 * Everything is packed into one file (resources/app.asar), which installs and starts faster than 50,000 small files;
 * players change the game's files through the mods folder instead (see main.js). */
'use strict';
const pkg = require('./package.json');

module.exports = {
  appId: 'com.tellerandtold.game',
  productName: 'Teller & Told',
  executableName: 'TellerAndTold', // the program's file name: no "&" or spaces, which trip up scripts and launchers
  copyright: 'Teller & Told',
  directories: { app: '..', output: 'dist', buildResources: 'build' },
  electronVersion: pkg.devDependencies.electron,
  npmRebuild: false, // nothing to compile: the game has no native parts
  publish: null, // Steam brings the updates: the app looks for none of its own
  asar: true,
  files: [
    'server.js',
    'server/**/*',
    'public/**/*',
    '!public/url.htm', // a stray web page saved by accident, not part of the game
    'desktop/main.js',
    'desktop/preload.js',
    'desktop/build/icon.png',
  ],
  extraMetadata: {
    name: 'teller-and-told',
    productName: 'Teller & Told',
    version: pkg.version,
    description: 'Teller & Told: a story told by two.',
    author: 'Teller & Told',
    main: 'desktop/main.js',
  },
  linux: { target: [{ target: 'dir', arch: ['x64'] }], icon: 'build/icon.png', category: 'Game' },
  win: { target: [{ target: 'dir', arch: ['x64'] }], icon: 'build/icon.png' },
  mac: { target: [{ target: 'dir', arch: ['universal'] }], icon: 'build/icon.png', category: 'public.app-category.role-playing-games' },
};
