const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');

// The renderer only selects an ID. Never accept arbitrary URLs or command arguments.
const builtins = require('../chrome-extension/targets.json');
const targets = new Map(Object.entries(builtins));
function setSites(sites){
  targets.clear();
  for(const site of sites)targets.set(site.id,site.url);
  targets.set('chrome',builtins.chrome);
}
let bridge;
function startBridge() {
  bridge ??= require('./tab-bridge').createBridge();
}

async function launch(id) {
  if (!targets.has(id)) throw new Error('Unknown shortcut');
  const url=targets.get(id);
  if (builtins[id]===url && await bridge?.activate(id)) return;
  const roots = [process.env.ProgramW6432, process.env.ProgramFiles,
    process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA];
  const executable = roots.filter(Boolean)
    .map(root => path.join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    .find(file => existsSync(file));
  if (!executable) throw new Error('Chrome not installed');
  await new Promise((resolve, reject) => {
    const child = spawn(executable, [url], { detached: true, stdio: 'ignore' });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); resolve(); });
  });
}

module.exports = { targets, launch, startBridge, setSites };
