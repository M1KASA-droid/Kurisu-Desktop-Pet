const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');

const root = path.join(__dirname, '..', 'action');
const idleSource = '7a2e5c8b725094371ff8dc4ddec6f96831eb5231054c8c90fe4f44e9e07cdd79';

function matchesArtwork(pet, assets) {
  if (pet.width !== 1254 || pet.height !== 1254) return false;
  const bytes = fs.readFileSync(path.join(assets, pet.asset));
  // Bundled PNG and the older Electron import encode the same artwork.
  const hash=createHash('sha256').update(bytes).digest('hex');
  return hash===idleSource || hash==='28d12b16955a7e5217539e2be915fe54d9f717a03664cb80e78df08ce33df926';
}

function listActions() {
  const bundled=path.join(__dirname,'actions.json');
  if(fs.existsSync(bundled))return JSON.parse(fs.readFileSync(bundled,'utf8')).map(item=>
    item.file?{...item,url:pathToFileURL(path.join(root,item.name,item.file)).href}:item);
  if (!fs.existsSync(root)) return [];
  const actions = [];
  for (const entry of fs.readdirSync(root, {withFileTypes:true})) {
    if (!entry.isDirectory() || entry.name === '常态呼吸') continue;
    for (const filename of ['motion.png', 'skeptical.png']) {
      const file = path.join(root, entry.name, filename);
      if (!fs.existsSync(file)) continue;
      actions.push({name:entry.name, url:pathToFileURL(file).href, fullFrame:filename === 'skeptical.png'});
      break;
    }
  }
  return actions;
}

// stage.cjs places source point (600,1246) at (750,1440) on a 1500-square stage.
// The saved pet, collision bounds and mouse mask all stay in the 1254-square space.
const stage = {side:1500, source:1254, left:150, top:194};
function stageBounds(bounds) {
  const scale = bounds.width / stage.source;
  const side = Math.round(stage.side * scale);
  return {x:bounds.x-Math.round(stage.left*scale), y:bounds.y-Math.round(stage.top*scale),
    width:side, height:side};
}
module.exports = { matchesArtwork, listActions, stage, stageBounds };
