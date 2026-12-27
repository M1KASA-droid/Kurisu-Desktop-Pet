const { app, BrowserWindow, dialog, globalShortcut, ipcMain, Menu, nativeImage, powerMonitor, screen, shell, Tray } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const library = require('./action-library');
const animated = new WeakMap();
const mini = require('./mini');
const docks = new WeakMap();
const { createHitMask, visibleImageBounds, hitTestAlpha, petMenuPosition, PET_MENU_SIZE, releaseVelocity, advanceThrow, clamp } = require('./interaction');
const { parsePetRecords } = require('./pet-config');
const { readUsage, formatUsage } = require('./usage');
const chrome = require('./chrome');
const locale=require('./locale');
function currentLanguage(){return primary()?.preferences?.language || 'zh';}
const {createSites,fetchIcon}=require('./websites');
let sites;
const icons=new Map();
const fullscreen = require('./fullscreen');

// Keep existing installations' settings and images when changing the display name.
app.setPath('userData', process.env.DESKTOP_PET_DATA_DIR || path.join(app.getPath('appData'), app.isPackaged?'Kurisu':'桌宠'));
app.setName('Kurisu');

const pets = new Map();
const windows = new Map();
const drags = new Map();
const motions = new Map();
const silhouettes = new Map();
const zooms = new Map();
const appliedBounds = new Map();
const heldPointers = new Set();
const MIN_SIZE = 80;
const MAX_SIZE = 480;
const HOTKEY = 'Control+Alt+P';
const HOTKEY_LABEL = 'Ctrl+Alt+P';
const APP_ICON = path.join(__dirname, '..', 'picture', 'amadeus-icon.ico');
const TRAY_ICON = path.join(__dirname, '..', 'picture', 'amadeus-icon.png');
let manager, primaryId;
let saveTimer;
let storage;
let quitting = false;
let hitTestTimer;
let preserveConfig = false;
let tray;
let petsHidden = true;
let manualHide = false, fullscreenHide = false, fullscreenEnabled = false;
let stopWatcher, startupTimer;
let hotkeyRegistered = false;
let trayMenuState;
let petMenuWindow;
let petMenuOwner;

function loadPets() {
  fs.mkdirSync(storage.assets, { recursive: true });
  try {
    const records = parsePetRecords(fs.readFileSync(storage.config, 'utf8'));
    for (const pet of records) {
      if (path.basename(pet.asset) === pet.asset && fs.existsSync(path.join(storage.assets, pet.asset))) pets.set(pet.id, pet);
      else preserveConfig = true;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      preserveConfig = true;
      console.error('Could not read pet configuration:', error);
    }
  }
}

function savePets() {
  clearTimeout(saveTimer);
  if (preserveConfig) {
    if (!pets.size) return;
    fs.copyFileSync(storage.config, `${storage.config}.recovery-${randomUUID()}`, fs.constants.COPYFILE_EXCL);
    preserveConfig = false;
  }
  fs.writeFileSync(storage.config + '.tmp', JSON.stringify([...pets.values()], null, 2));
  fs.renameSync(storage.config + '.tmp', storage.config);
}

function changed() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(savePets, 150);
  notifyManager();
  refreshTrayMenu();
}

function positionFor(pet) {
  const scale = pet.size / Math.max(pet.width, pet.height);
  return { width: Math.max(1, Math.round(pet.width * scale)), height: Math.max(1, Math.round(pet.height * scale)) };
}

function frameIntervalFor(pet) {
  const display = screen.getDisplayMatching({ x: pet.x, y: pet.y, ...positionFor(pet) });
  return 1000 / clamp(display.displayFrequency || 60, 60, 165);
}

function applyPetBounds(pet, refreshShape = true) {
  // Supplying the configured size prevents repeated setPosition calls from
  // accumulating device-pixel rounding errors on Windows high-DPI displays.
  const window = windows.get(pet.id);
  if (!window || window.isDestroyed()) return;
  const bounds = { x: pet.x, y: pet.y, ...positionFor(pet) };
  const previous = appliedBounds.get(pet.id);
  if (!previous || Object.keys(bounds).some(key => bounds[key] !== previous[key])) {
    if (!docks.has(window)) window.setBounds(animated.has(window) ? library.stageBounds(bounds) : bounds);
    appliedBounds.set(pet.id, bounds);
  }
  if (refreshShape) updateSilhouette(pet, window);
}

function updateSilhouette(pet, window) {
  let cached = silhouettes.get(pet.id);
  if (!cached || cached.asset !== pet.asset) {
    const scale = MAX_SIZE / Math.max(pet.width, pet.height);
    const width = Math.max(1, Math.round(pet.width * scale));
    const height = Math.max(1, Math.round(pet.height * scale));
    const image = nativeImage.createFromPath(path.join(storage.assets, pet.asset)).resize({ width, height });
    cached = { asset: pet.asset, ...createHitMask(image.toBitmap(), width, height) };
    silhouettes.set(pet.id, cached);
  }
  updateMouseHit(pet, window, screen.getCursorScreenPoint());
}

function updateMouseHit(pet, window, point) {
  const mask = silhouettes.get(pet.id);
  if (!mask || window.isDestroyed()) return;
  const bounds = appliedBounds.get(pet.id) || { x: pet.x, y: pet.y, ...positionFor(pet) };
  const dock = docks.get(window);
  const local = dock && mini.source(mini.pose(dock),point.x-dock.box.x,point.y-dock.box.y);
  const hit = dock ? hitTestAlpha(mask,{x:0,y:0,width:1,height:1},local) : hitTestAlpha(mask, bounds, point);
  const ignore = !drags.has(pet.id) && !heldPointers.has(pet.id) && !hit;
  if (mask.ignore === ignore) return;
  // A native window shape also clips the drawn pixels. Only toggle input
  // routing here; the transparent window remains visually unrestricted.
  window.setIgnoreMouseEvents(ignore, ignore ? { forward: true } : undefined);
  mask.ignore = ignore;
}

function syncHitPolling() {
  if (petsHidden || !windows.size) {
    clearInterval(hitTestTimer);
    hitTestTimer = null;
  } else if (!hitTestTimer) hitTestTimer = setInterval(pollPetHitAreas, 12);
}

const observations = new WeakMap();
let idleSeconds = 0, nextIdleCheck = 0;
function pollPetHitAreas() {
  if (petsHidden || !windows.size) return;
  const point = screen.getCursorScreenPoint();
  const time = performance.now();
  if (time >= nextIdleCheck) {
    idleSeconds = powerMonitor.getSystemIdleTime();
    nextIdleCheck = time + 750;
  }
  for (const [id, window] of windows) {
    const pet = pets.get(id);
    if (pet) updateMouseHit(pet, window, point);
    if (!animated.has(window) || !window.isVisible()) continue;
    const last = observations.get(window);
    if (last && time-last.time < 30) continue;
    const bounds = appliedBounds.get(id);
    if (!bounds) continue;
    const moved = !!last && (point.x !== last.x || point.y !== last.y);
    if (moved) idleSeconds = 0;
    const busy = drags.has(id) || heldPointers.has(id) || motions.has(id) || petMenuOwner === id;
    if (!moved && last && bounds === last.bounds && busy === last.busy &&
        idleSeconds === last.idle && time-last.time < 1000) continue;
    observations.set(window,{...point,time,bounds,busy,idle:idleSeconds});
    const dock=docks.get(window);
    const local=dock && mini.source(mini.pose(dock),point.x-dock.box.x,point.y-dock.box.y);
    window.webContents.send('pet:attention',{
      x:local ? local.x : (point.x-bounds.x)/bounds.width,
      y:local ? local.y : (point.y-bounds.y)/bounds.height,
      idle:idleSeconds, moved, busy, hit:!silhouettes.get(id)?.ignore
    });
  }
}

function visiblePosition(pet, size) {
  const display = screen.getDisplayMatching({ x: pet.x, y: pet.y, ...size });
  const area = display.workArea;
  const margin = 24;
  return {
    x: Math.round(Math.min(area.x + area.width - margin, Math.max(area.x - size.width + margin, pet.x))),
    y: Math.round(Math.min(area.y + area.height - margin, Math.max(area.y - size.height + margin, pet.y)))
  };
}

function makePetWindow(pet) {
  if (windows.has(pet.id) || !pet.visible || petsHidden) return;
  const size = positionFor(pet);
  Object.assign(pet, visiblePosition(pet, size));
  const bounds = { x: pet.x, y: pet.y, ...size };
  const hasIdle = library.matchesArtwork(pet, storage.assets);
  const initialBounds = hasIdle ? library.stageBounds(bounds) : bounds;
  const window = new BrowserWindow({
    ...initialBounds,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  window.setMenu(null);
  // At fractional DPI Windows may enlarge the newly created transparent
  // window. Correct it before the renderer measures its first canvas.
  if (hasIdle) window.setBounds(initialBounds);
  window.setAlwaysOnTop(true, 'screen-saver');
  window.on('show', () => {
    window.setAlwaysOnTop(true, 'screen-saver');
    window.moveTop();
  });
  if (hasIdle) animated.set(window, enabledActions(pet));
  windows.set(pet.id, window);
  syncHitPolling();
  appliedBounds.set(pet.id, { x: pet.x, y: pet.y, ...size });
  window.loadFile(path.join(__dirname, 'pet.html'));
  window.once('ready-to-show', () => {
    updateSilhouette(pet, window);
    if (!petsHidden && pet.visible) window.showInactive();
  });
  window.on('closed', () => {
    clearBubble(pet.id);
    if (windows.get(pet.id) !== window) return;
    windows.delete(pet.id);
    syncHitPolling();
    stopDrag(pet.id);
    stopMotion(pet.id);
    stopZoom(pet.id);
    silhouettes.delete(pet.id);
    appliedBounds.delete(pet.id);
    heldPointers.delete(pet.id);
    closePetMenu(pet.id);
    if (quitting) return;
    if (pets.has(pet.id) && pet.visible) {
      pet.visible = false;
      changed();
    }
  });
}

const ai=require('./chat-main')({fromManager,language:currentLanguage,icon:APP_ICON,
  settings:()=>showManager('ai'),bounds:()=>{
    const pet=primary(),owner=windows.get(pet?.id);
    if(!owner||owner.isDestroyed()||!owner.isVisible())return null;
    return docks.get(owner)?.box||appliedBounds.get(pet.id)||owner.getBounds();
  }});
function createManager(section) {
  manager = new BrowserWindow({
    width: 940, height: 710,
    minWidth: 770, minHeight: 570,
    title: 'Kurisu',
    icon: APP_ICON,
    backgroundColor: '#faf8f6',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  manager.setMenu(null);
  manager.loadFile(path.join(__dirname, 'manager.html'),{query:{section:section==='ai'?'ai':'settings'}});
  manager.on('closed', () => { ai.stopTest(); manager = null; });
}

function showManager(section) {
  if (quitting) return;
  if (!manager || manager.isDestroyed()) { createManager(section); return; }
  if(section==='ai')manager.webContents.send('manager:section','ai');
  if (manager.isMinimized()) manager.restore();
  manager.show();
  manager.focus();
}

const USAGE_SIZE = { width: 126, height: 60 };
const quota=require('./quota').createQuota(path.join(app.getPath('userData'),'quota.json'),require('electron').safeStorage);
ipcMain.handle('manager:quota',async(event,action,input)=>{
  fromManager(event);
  try{
    const result=await quota.manage(action,input);
    if(action==='save')usageRequest=null;
    return result;
  }catch(e){return {error:e.reason||'network'};}
});
let usageRequest;

async function showUsage(popup, visible, area) {
  const source=quota.info();
  const custom=source.source!=='codex';
  const size=custom?{width:180,height:62}:USAGE_SIZE;
  const position = petMenuPosition(visible, area, size);
  popup.setBounds({ ...position, ...size });
  popup.webContents.send('usage:display', custom?source:null);
  if (!usageRequest) {
    const pending = (custom?quota.read():readUsage()
      .then(limits => limits.map(item => item.remaining))
      .catch(error => error.code === 'CODEX_NOT_FOUND' ? 'install' : formatUsage().map(item => item.remaining)))
      .finally(() => { if(usageRequest===pending)usageRequest = null; });
    usageRequest=pending;
  }
  const limits = await usageRequest;
  if (popup !== petMenuWindow || popup.isDestroyed()) return;
  popup.webContents.send('usage:display', limits);
  setTimeout(() => {
    if (petMenuWindow === popup) closePetMenu();
  }, 5000);
}

function showTrayUsage() {
  const pet = [...pets.values()].find(item => windows.get(item.id)?.isVisible());
  openPetMenu(pet, 'usage');
}

function refreshTrayMenu() {
  if (!tray || tray.isDestroyed()) return;
  const labels=locale(currentLanguage());
  const state = `${currentLanguage()}:${petsHidden}:${hotkeyRegistered}:${fullscreenEnabled}`;
  if (trayMenuState === state) return;
  trayMenuState = state;
  const items = [
    { label: labels.open, click: showManager },
    { label: petsHidden ? labels.show : labels.hide, click: togglePetsVisibility },
    { label: labels.game, type:'checkbox', checked:fullscreenEnabled,
      click: item => setFullscreenMode(item.checked,true) },
    { label: labels.usage, click: showTrayUsage },
    { label: labels.exit, click: () => app.quit() }
  ];
  tray.setContextMenu(Menu.buildFromTemplate(items));
  tray.setToolTip(hotkeyRegistered ? `Kurisu · ${HOTKEY_LABEL} ${labels.toggle}` : 'Kurisu');
}

async function createTray() {
  let icon = nativeImage.createFromPath(TRAY_ICON);
  if (icon.isEmpty()) icon = await app.getFileIcon(process.execPath, { size: 'small' });
  if (quitting) return;
  const size = icon.getSize();
  const scale = 32 / Math.max(size.width, size.height);
  tray = new Tray(icon.resize({ width: Math.max(1, Math.round(size.width * scale)), height: Math.max(1, Math.round(size.height * scale)) }));
  tray.on('double-click', () => {
    if (![...pets.values()].some(pet => pet.visible)) showManager();
    else if (petsHidden) togglePetsVisibility();
  });
  refreshTrayMenu();
}

function setFullscreenMode(enabled,save=false) {
  clearTimeout(startupTimer);
  stopWatcher?.();
  stopWatcher=null;
  fullscreenEnabled=enabled;
  if (save) {
    try { fs.writeFileSync(storage.fullscreen,JSON.stringify(enabled)); }
    catch(error) { console.warn('Could not save fullscreen preference',error.message); }
  }
  function update(active) {
    clearTimeout(startupTimer);
    fullscreenHide=active;
    syncVisibility();
  }
  if (enabled) {
    // Wait for the first sample before showing pets over a running game.
    startupTimer=setTimeout(()=>update(false),1200);
    stopWatcher=fullscreen.watch(update);
  } else update(false);
  refreshTrayMenu();
  notifyManager();
}

function togglePetsVisibility() {
  manualHide=!petsHidden;
  // Explicit Show overrides auto-hide until the next fullscreen session.
  if (!manualHide) fullscreenHide=false;
  syncVisibility();
}

function syncVisibility() {
  if (quitting || petsHidden===(manualHide || fullscreenHide)) return;
  petsHidden=manualHide || fullscreenHide;
  ai.visibility(!petsHidden);
  syncHitPolling();
  if (petsHidden) {
    closePetMenu();
    for (const [id, window] of windows) {
      clearBubble(id);
      stopDrag(id);
      stopMotion(id);
      stopZoom(id);
      heldPointers.delete(id);
      window.hide();
    }
    changed();
  } else {
    for (const pet of pets.values()) {
      if (!pet.visible) continue;
      const window = windows.get(pet.id);
      if (window && !window.isDestroyed()) {
        updateMouseHit(pet, window, screen.getCursorScreenPoint());
        window.showInactive();
      } else makePetWindow(pet);
    }
  }
  refreshTrayMenu();
}

function fromManager(event) {
  if (!manager || event.sender !== manager.webContents) throw new Error('Only the manager may change pet settings.');
}

function checkSiteWindow(event){
  if(event.sender!==petMenuWindow?.webContents)fromManager(event);
}
ipcMain.handle('sites:list',event=>{
  checkSiteWindow(event);
  return sites.items;
});
ipcMain.handle('sites:change',(event,edit)=>{
  fromManager(event);
  try{
    sites.change(edit);
    chrome.setSites(sites.items);
    if(edit.remove)icons.delete(edit.remove);
    closePetMenu();
    return {items:sites.items};
  }catch(e){return {error:e.message};}
});
ipcMain.handle('sites:icon',(event,id)=>{
  checkSiteWindow(event);
  const site=sites.items.find(s=>s.id===id);
  if(!site || !id.startsWith('site-'))return null;
  if(!icons.has(id))icons.set(id,fetchIcon(site.url).catch(()=>null));
  return icons.get(id);
});

function currentPet(event) {
  for (const [id, window] of windows) {
    if (window.webContents === event.sender) return pets.get(id);
  }
  throw new Error('Unknown pet window.');
}

function assetUrl(pet) {
  const image = nativeImage.createFromPath(path.join(storage.assets, pet.asset));
  if (image.isEmpty()) throw new Error('The image could not be loaded.');
  return image.toDataURL();
}

const catalog=library.listActions();
const defaults={language:'zh',bubbles:true,interval:4,blocked:[]};
function preferences(pet){
  return {...defaults,...pet.preferences};
}
function enabledActions(pet){
  const blocked=new Set(preferences(pet).blocked);
  return catalog.filter(a=>!blocked.has(a.name));
}
function primary(){
  return pets.get(primaryId);
}
const authorUrl='https://x.com/nai_guo95429';
function managerState(){
  const pet=primary();
  if(!pet)return null;
  return {...preferences(pet),authorUrl,size:pet.size,fullscreen:fullscreenEnabled,
    names:catalog.map(a=>a.name),visible:pet.visible};
}
function notifyManager(){
  manager?.webContents.send('pets:changed',managerState());
}
ipcMain.handle('manager:extension-folder',async event=>{
  fromManager(event);
  const error=await shell.openPath(path.resolve(__dirname,'..','chrome-extension'));
  return !error;
});
ipcMain.handle('manager:author',event=>{
  fromManager(event);
  if(!authorUrl)throw new Error('Missing author URL');
  return shell.openExternal(authorUrl);
});
ipcMain.handle('manager:read',event=>{
  fromManager(event);
  return managerState();
});
ipcMain.handle('manager:save',(event,patch)=>{
  fromManager(event);
  const pet=primary(), id=pet.id, win=windows.get(id);
  const next=preferences(pet);
  delete next.speech;
  if(['zh','en','ja'].includes(patch.language)){
    next.language=patch.language;
    closePetMenu();
    for(const key of bubbles.keys())clearBubble(key);
  }
  if(typeof patch.bubbles==='boolean')next.bubbles=patch.bubbles;
  if([0,4,15,60].includes(patch.interval))next.interval=patch.interval;
  if(Array.isArray(patch.blocked)){
    const disabled=new Set(patch.blocked);
    next.blocked=catalog.map(a=>a.name).filter(name=>disabled.has(name));
  }
  pet.preferences=next;
  if(patch.language)ai.update();
  if(Number.isFinite(patch.size)){
    stopMotion(id);
    stopZoom(id);
    const old=positionFor(pet);
    pet.size=clamp(Math.round(patch.size),MIN_SIZE,MAX_SIZE);
    const size=positionFor(pet);
    pet.x+=Math.round((old.width-size.width)/2);
    pet.y+=old.height-size.height;
    constrainDrag(pet);
    applyPetBounds(pet);
  }
  if(typeof patch.visible==='boolean' && patch.visible && !pet.visible){
    pet.visible=true;
    makePetWindow(pet);
  }
  if(patch.bubbles===false || patch.blocked || patch.size)clearBubble(id);
  if(animated.has(win) && (patch.blocked || patch.interval!==undefined)){
    closePetMenu(id);
    const actions=enabledActions(pet);
    animated.set(win,actions);
    win.webContents.send('pet:playlist',actions,next.interval);
  }
  if(typeof patch.fullscreen==='boolean' && patch.fullscreen!==fullscreenEnabled)setFullscreenMode(patch.fullscreen,true);
  savePets();
  refreshTrayMenu();
  return managerState();
});
ipcMain.handle('manager:play',(event,name)=>{
  fromManager(event);
  const pet=primary(), win=windows.get(pet.id);
  if(!win?.isVisible() || !animated.get(win)?.some(a=>a.name===name))return false;
  if(docks.has(win))restorePet(pet);
  closePetMenu(pet.id);
  win.webContents.send('pet:play',name);
  return true;
});

ipcMain.handle('pet:initialize', event => {
  const pet = currentPet(event);
  const still = assetUrl(pet);
  if (!animated.has(windows.get(pet.id))) return { still };
  return { still, idle:true, stage:library.stage, interval:preferences(pet).interval, actions:animated.get(windows.get(pet.id)) };
});

ipcMain.on('pet:pointer-hold', (event, held) => {
  const pet = currentPet(event);
  if (held) {
    heldPointers.add(pet.id);
    stopMotion(pet.id);
    stopZoom(pet.id);
  } else {
    heldPointers.delete(pet.id);
    changed();
  }
});

ipcMain.on('pet:menu', (event, mode) =>
  openPetMenu(currentPet(event), mode === 'shortcuts' ? mode : 'menu'));

function openPetMenu(pet, mode) {
  const usageOnly = mode === 'usage';
  const shortcuts = mode === 'shortcuts';
  if (quitting) return;
  if (!usageOnly && petMenuOwner === pet.id) { closePetMenu(); return; }
  closePetMenu();
  if (pet) {
    clearBubble(pet.id);
    stopMotion(pet.id);
    stopZoom(pet.id);
  }
  const owner = pet && windows.get(pet.id);
  // Static windows can be rounded by Windows at fractional display scales.
  // Animated windows include extra stage padding, so use the artwork bounds.
  const dock = docks.get(owner);
  const bounds = dock ? dock.box : !pet ? tray.getBounds() :
    animated.has(owner) ? appliedBounds.get(pet.id) : owner.getBounds();
  const area = screen.getDisplayMatching(bounds).workArea;
  const visible = pet && !dock ? visibleImageBounds(silhouettes.get(pet.id), bounds) : bounds;
  const actions = !shortcuts && !usageOnly && animated.get(owner);
  const size = shortcuts ? { width: 260, height: 260 } : usageOnly ? USAGE_SIZE :
    actions?.length ? { ...PET_MENU_SIZE, height: PET_MENU_SIZE.height + 49 } : PET_MENU_SIZE;
  const position = petMenuPosition(visible, area, size, shortcuts);
  const popup = new BrowserWindow({
    ...position, ...size,
    title: 'Kurisu menu', frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: false, movable: false, alwaysOnTop: true, skipTaskbar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false,
      backgroundThrottling: false }
  });
  petMenuWindow = popup;
  petMenuOwner = pet?.id;
  popup.setMenu(null);
  popup.setAlwaysOnTop(true, 'screen-saver');
  // A hidden transparent window on Windows can wait for the next desktop
  // repaint before emitting ready-to-show. The loaded menu can show itself.
  let presented = false;
  function presentMenu() {
    if (presented || petMenuWindow !== popup || popup.isDestroyed()) return;
    presented = true;
    // Windows may round an initially constructed window's outer dimensions on
    // a scaled display. Anchor using the measured menu size, not its nominal size.
    const measured = popup.getBounds();
    const aligned = petMenuPosition(visible, area, measured, shortcuts);
    if (measured.x !== aligned.x || measured.y !== aligned.y) {
      popup.setBounds({ ...aligned, ...size });
    }
    if (usageOnly) {
      showUsage(popup, visible, area);
      popup.showInactive();
      return;
    }
    if (actions?.length) popup.webContents.send('pet-menu:actions', actions.map(item => item.name));
    popup.show();
    // Windows can shift the popup away from the taskbar when it first appears.
    const shown = popup.getBounds();
    const target = petMenuPosition(visible, area, shown, shortcuts);
    if (Math.abs(shown.x - target.x) > 1 || Math.abs(shown.y - target.y) > 1) {
      popup.setPosition(target.x, target.y);
    }
    popup.moveTop();
    popup.focus();
    popup.webContents.invalidate();
  }
  popup.once('ready-to-show', presentMenu);
  popup.webContents.once('did-finish-load', presentMenu);
  popup.on('blur', () => { if (petMenuWindow === popup) closePetMenu(); });
  popup.on('closed', () => {
    if (actions?.length && !owner.isDestroyed()) owner.webContents.send('pet:browse', false);
    if (petMenuWindow === popup) { petMenuWindow = null; petMenuOwner = null; }
  });
  popup.loadFile(path.join(__dirname, shortcuts ? 'shortcuts.html' : 'pet-menu.html'), { query: { mode, lang:currentLanguage() } });
}

function closePetMenu(ownerId) {
  if (ownerId && petMenuOwner !== ownerId) return;
  const popup = petMenuWindow;
  petMenuWindow = null;
  petMenuOwner = null;
  if (popup && !popup.isDestroyed()) popup.destroy();
}

ipcMain.on('pet-menu:choose', (event, action, name) => {
  if (!petMenuWindow || event.sender !== petMenuWindow.webContents) return;
  if (action === 'browse' || action === 'play') {
    const owner = windows.get(petMenuOwner);
    const actions = animated.get(owner);
    if (!actions) return;
    if (action === 'browse') return owner.webContents.send('pet:browse', name === true);
    if (!actions.some(item => item.name === name)) return;
    if (docks.has(owner)) restorePet(pets.get(petMenuOwner));
    closePetMenu();
    owner.webContents.send('pet:play', name);
    return;
  }
  if (action === 'usage') {
    const bounds = appliedBounds.get(petMenuOwner);
    const visible = docks.get(windows.get(petMenuOwner))?.box || visibleImageBounds(silhouettes.get(petMenuOwner), bounds);
    return showUsage(petMenuWindow, visible, screen.getDisplayMatching(bounds).workArea);
  }
  closePetMenu();
  if (action === 'open') showManager();
  else if(action==='chat')ai.open();
  else if (action === 'documents') {
    shell.openPath(path.resolve(__dirname, '..')).then(error => {
      if (error) dialog.showErrorBox(locale(currentLanguage()).folderError, error);
    }).catch(error => dialog.showErrorBox(locale(currentLanguage()).folderError, error.message));
  }
  else if (action === 'close') app.quit();
  else if (chrome.targets.has(action)) {
    chrome.launch(action).catch(() => dialog.showErrorBox(locale(currentLanguage()).chromeError,
      locale(currentLanguage()).chromeHelp));
  }
});

ipcMain.on('pet:close', event => {
  currentPet(event);
  app.quit();
});

ipcMain.on('pet:cursor', (event, point) => {
  if (!validPoint(point)) return;
  for (const [id, window] of windows) {
    if (window.webContents === event.sender) {
      const pet = pets.get(id);
      if (pet) updateMouseHit(pet, window, point);
      return;
    }
  }
});

function stopMotion(id) {
  const motion = motions.get(id);
  if (motion) clearTimeout(motion.timer);
  motions.delete(id);
}

function stopDrag(id) {
  const drag = drags.get(id);
  if (drag) clearTimeout(drag.timer);
  if (drag) clearTimeout(drag.holdTimer);
  drags.delete(id);
}

function stopZoom(id) {
  const zoom = zooms.get(id);
  if (zoom) clearTimeout(zoom.timer);
  zooms.delete(id);
}

function movementBounds(pet, size, pointer) {
  const display = pointer
    ? screen.getDisplayNearestPoint({ x: Math.round(pointer.x), y: Math.round(pointer.y) })
    : screen.getDisplayMatching({ x: pet.x, y: pet.y, ...size });
  const area = display.workArea;
  const box = visibleImageBounds(silhouettes.get(pet.id), { x: 0, y: 0, ...size });
  const limits = {
    left: area.x - box.x, right: area.x - box.x + Math.max(0, area.width - box.width),
    top: area.y - box.y, floor: area.y - box.y + Math.max(0, area.height - box.height)
  };
  return { box, limits };
}

function constrainDrag(pet, pointer) {
  const { limits } = movementBounds(pet, positionFor(pet), pointer);
  pet.x = clamp(pet.x, limits.left, limits.right);
  pet.y = clamp(pet.y, limits.top, limits.floor);
}

ipcMain.on('pet:dodge', event => {
  const pet = currentPet(event);
  const id = pet.id;
  if (!animated.has(windows.get(id)) || docks.has(windows.get(id)) || petsHidden || petMenuOwner === id ||
      motions.has(id) || drags.has(id) || heldPointers.has(id) || zooms.has(id)) return;
  const size = positionFor(pet);
  const {limits,box} = movementBounds(pet,size);
  const cursor = screen.getCursorScreenPoint();
  const distance = Math.max(86,box.width*1.12);
  let sign = cursor.x <= pet.x+box.x+box.width/2 ? 1 : -1;
  const room = dir => dir>0 ? limits.right-pet.x : pet.x-limits.left;
  if (room(sign)<distance && room(-sign)>room(sign)) sign*=-1;
  const from = pet.x, base = pet.y;
  clearBubble(id);
  const to = clamp(from+sign*distance,limits.left,limits.right);
  const start = performance.now(), motion = {};
  function hop() {
    const t = Math.min(1,(performance.now()-start)/370);
    pet.x = Math.round(from+(to-from)*t*t*(3-2*t));
    pet.y = Math.round(clamp(base-4*t*(1-t)*Math.min(36,size.height*.13),limits.top,limits.floor));
    applyPetBounds(pet,false);
    if (t<1) motion.timer=setTimeout(hop,frameIntervalFor(pet));
    else {stopMotion(id); changed();}
  }
  motions.set(id,motion);
  hop();
});

function startMotion(pet, velocity) {
  const size = positionFor(pet);
  const { box, limits } = movementBounds(pet, size);
  const state = {
    x: clamp(pet.x, limits.left, limits.right), y: clamp(pet.y, limits.top, limits.floor),
    ...velocity, grounded: false
  };
  if (state.y >= limits.floor - 3 && Math.abs(state.vy) < 120) state.vy = -Math.min(360, Math.abs(state.vx) * 0.22);
  let previous = performance.now();
  const started = previous;
  const frameInterval = frameIntervalFor(pet);
  const motion = {};
  let nextFrame = previous;
  function frame() {
    const now = performance.now();
    let elapsed = Math.min(0.08, (now - previous) / 1000);
    let done = false;
    let impact;
    function onHit(hit) {
      if (!impact || hit.speed > impact.speed) impact = hit;
    }
    while (elapsed > 0 && !done) {
      const step = Math.min(elapsed, 1 / 120);
      done = advanceThrow(state, limits, step, onHit);
      elapsed -= step;
    }
    previous = now;
    pet.x = Math.round(state.x);
    pet.y = Math.round(state.y);
    applyPetBounds(pet, false);
    if (impact) windows.get(pet.id)?.webContents.send('pet:impact', { ...impact, box, size });
    if (done || now - started > 12000) {
      pet.y = limits.floor;
      applyPetBounds(pet);
      stopMotion(pet.id);
      changed();
      return;
    }
    nextFrame = Math.max(nextFrame + frameInterval, now);
    motion.timer = setTimeout(frame, Math.max(1, nextFrame - performance.now()));
  }
  motions.set(pet.id, motion);
  motion.timer = setTimeout(frame, 1);
}

function watchEdge(pet,drag,point) {
  const {limits}=movementBounds(pet,positionFor(pet),point);
  drag.push=[limits.left-pet.x,pet.x-limits.right,limits.top-pet.y,pet.y-limits.floor];
  pet.x=clamp(pet.x,limits.left,limits.right);
  pet.y=clamp(pet.y,limits.top,limits.floor);
  drag.latest=point;
  const edge=mini.touching(pet,limits,drag);
  if (edge===drag.edge) return;
  clearTimeout(drag.holdTimer);
  drag.edge=edge;
  if (!edge) return;
  drag.holdTimer=setTimeout(()=>{
    const win=windows.get(pet.id);
    if (!win || drags.get(pet.id)!==drag || drag.resized || petsHidden) return;
    const area=screen.getDisplayNearestPoint({x:Math.round(drag.latest.x),y:Math.round(drag.latest.y)}).workArea;
    const box=mini.dock(edge,area,drag.latest);
    clearTimeout(drag.timer);
    Object.assign(drag,{timer:null,edge:null,pointer:drag.latest,box,samples:[]});
    const since=Date.now();
    docks.set(win,{edge,area,box,since});
    win.webContents.send('pet:mini',{edge,since});
    win.setBounds(box);
    changed();
  },mini.holdMs);
}

function restorePet(pet,point) {
  const win=windows.get(pet.id);
  const {box}=docks.get(win);
  clearBubble(pet.id);
  docks.delete(win);
  const anchor=point || {x:box.x+44,y:box.y+44};
  pet.x=Math.round(anchor.x-pet.size*.48);
  pet.y=Math.round(anchor.y-pet.size*.30);
  constrainDrag(pet,anchor);
  appliedBounds.delete(pet.id);
  win.webContents.send('pet:mini',false);
  applyPetBounds(pet);
  changed();
}

const bubbles=new Map();
const lines=require('./dialogue.json');
function clearBubble(id) {
  const item=bubbles.get(id);
  if (!item) return;
  bubbles.delete(id);
  clearTimeout(item.timer);
  if (!item.popup.isDestroyed()) item.popup.destroy();
}
function speak(pet,name) {
  const id=pet.id, owner=windows.get(id);
  if (!animated.get(owner)?.some(item=>item.name===name) || !owner.isVisible() ||
      petsHidden || quitting || docks.has(owner) || petMenuOwner===id) return;
  clearBubble(id);
  const bounds=visibleImageBounds(silhouettes.get(id),appliedBounds.get(id));
  const area=screen.getDisplayMatching(bounds).workArea;
  const speech=currentLanguage(),enabled=preferences(pet).bubbles;
  if(!enabled)return;
  const index=locale(speech).index;
  const zh=lines[name]?.[index] ?? ['刚才那一下，你看见了吗？','Did you catch that?','今の、見てた？'][index];
  // 14px per Chinese character, plus inner padding and transparent margins.
  const size={width:Math.max(98,Array.from(zh).length*(speech==='en'?9:14)+54),height:54};
  const head={...bounds,height:Math.round(bounds.height*.43)};
  const pos=petMenuPosition(head,area,size,head.x>area.x+area.width/2);
  const popup=new BrowserWindow({...size,...pos,frame:false,transparent:true,hasShadow:false,
    focusable:false,show:false,skipTaskbar:true,resizable:false,alwaysOnTop:true,
    webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true}});
  popup.setIgnoreMouseEvents(true);
  popup.setAlwaysOnTop(true,'screen-saver');
  const item={popup};
  bubbles.set(id,item);
  popup.once('ready-to-show',()=>{
    if (bubbles.get(id)!==item) return;
    popup.showInactive();
    item.timer=setTimeout(()=>clearBubble(id),3900);
  });
  popup.loadFile(path.join(__dirname,'speech.html'),{query:{zh,speech,side:pos.x<head.x?'left':'right'}})
    .catch(()=>{if(bubbles.get(id)===item)clearBubble(id);});
}
ipcMain.on('pet:speak',(event,name)=>speak(currentPet(event),name));

function validPoint(point) { return point && Number.isFinite(point.x) && Number.isFinite(point.y); }
function samplePoint(point) { return { x: point.x, y: point.y, time: Number.isFinite(point.time) ? point.time : performance.now() }; }

ipcMain.on('pet:drag-start', (event, point) => {
  const pet = currentPet(event);
  if (!validPoint(point)) return;
  clearBubble(pet.id);
  stopMotion(pet.id);
  stopZoom(pet.id);
  stopDrag(pet.id);
  const sample = samplePoint(point);
  drags.set(pet.id, { pointer: sample, box:docks.get(windows.get(pet.id))?.box, x: pet.x, y: pet.y, samples: [sample], frameInterval: frameIntervalFor(pet), timer: null, lastFrame: 0 });
});

ipcMain.on('pet:drag-move', (event, point) => {
  const pet = currentPet(event);
  const start = drags.get(pet.id);
  if (!start || !validPoint(point)) return;
  const sample = samplePoint(point);
  const win=windows.get(pet.id);
  const dock=docks.get(win);
  if (dock) {
    clearBubble(pet.id);
    const dx=sample.x-start.pointer.x, dy=sample.y-start.pointer.y;
    if (mini.inward(dock.edge,dx,dy)>=32) {
      restorePet(pet,sample);
      Object.assign(start,{pointer:sample,x:pet.x,y:pet.y,samples:[sample]});
    } else {
      dock.box=mini.dock(dock.edge,dock.area,{x:start.box.x+44+dx,y:start.box.y+44+dy});
      win.setBounds(dock.box);
    }
    return;
  }
  start.samples.push(sample);
  start.samples = start.samples.filter(item => sample.time - item.time <= 160);
  pet.x = Math.round(start.x + point.x - start.pointer.x);
  pet.y = Math.round(start.y + point.y - start.pointer.y);
  if (animated.has(win) && !start.resized) watchEdge(pet,start,sample);
  else constrainDrag(pet, point);
  const zoom = zooms.get(pet.id);
  if (zoom) zoom.point = sample;
  if (start.timer !== null) return;
  const delay = Math.max(0, start.frameInterval - (performance.now() - start.lastFrame));
  start.timer = setTimeout(() => {
    start.timer = null;
    start.lastFrame = performance.now();
    applyPetBounds(pet, false);
  }, delay);
});

ipcMain.on('pet:resize', (event, point, delta) => {
  const pet = currentPet(event);
  const drag = drags.get(pet.id);
  if (!drag || !validPoint(point) || !Number.isFinite(delta) || delta === 0) return;
  if (docks.has(windows.get(pet.id))) return;
  clearTimeout(drag.holdTimer);
  const sample = samplePoint(point);
  drag.pointer = sample;
  drag.x = pet.x;
  drag.y = pet.y;
  drag.samples = [sample];
  drag.resized = true;
  const existing = zooms.get(pet.id);
  const target = clamp(Math.round((existing?.target || pet.size) * (delta < 0 ? 1.08 : 1 / 1.08)), MIN_SIZE, MAX_SIZE);
  if (existing) { existing.target = target; existing.point = sample; return; }
  if (target === pet.size) return;
  const oldSize = positionFor(pet);
  const zoom = {
    target, value: pet.size, point: sample,
    anchorX: clamp((point.x - pet.x) / oldSize.width, 0, 1),
    anchorY: clamp((point.y - pet.y) / oldSize.height, 0, 1),
    time: performance.now(), frameInterval: frameIntervalFor(pet)
  };
  function frame() {
    const now = performance.now();
    const dt = Math.min(50, now - zoom.time);
    zoom.time = now;
    zoom.value += (zoom.target - zoom.value) * (1 - Math.exp(-dt / 32));
    const done = Math.abs(zoom.target - zoom.value) < 0.8;
    const nextSize = done ? zoom.target : Math.round(zoom.value);
    if (pet.size !== nextSize) {
      pet.size = nextSize;
      const size = positionFor(pet);
      pet.x = Math.round(zoom.point.x - zoom.anchorX * size.width);
      pet.y = Math.round(zoom.point.y - zoom.anchorY * size.height);
      constrainDrag(pet, zoom.point);
      const currentDrag = drags.get(pet.id);
      if (currentDrag) {
        currentDrag.pointer = zoom.point;
        currentDrag.x = pet.x;
        currentDrag.y = pet.y;
        currentDrag.samples = [zoom.point];
      }
      applyPetBounds(pet);
    }
    if (done) { stopZoom(pet.id); changed(); }
    else zoom.timer = setTimeout(frame, Math.max(1, zoom.frameInterval - (performance.now() - now)));
  }
  zooms.set(pet.id, zoom);
  zoom.timer = setTimeout(frame, 1);
});

ipcMain.on('pet:drag-end', (event, point) => {
  const pet = currentPet(event);
  const drag = drags.get(pet.id);
  stopDrag(pet.id);
  if (docks.has(windows.get(pet.id))) {
    updateMouseHit(pet,windows.get(pet.id),screen.getCursorScreenPoint());
    return;
  }
  const velocity = drag && !drag.resized && validPoint(point) && !point.canceled ? releaseVelocity(drag.samples, samplePoint(point).time) : null;
  if (velocity) { applyPetBounds(pet, false); startMotion(pet, velocity); return; }
  constrainDrag(pet);
  applyPetBounds(pet);
  changed();
});

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', (_event, commandLine) => {
    if (!commandLine.includes('--background') && petsHidden) togglePetsVisibility();
  });
  app.whenReady().then(() => {
    chrome.startBridge();
    const base = app.getPath('userData');
    sites=createSites(path.join(base,'websites.json'));
    chrome.setSites(sites.items);
    storage = { assets: path.join(base, 'assets'), config: path.join(base, 'pets.json'),
      fullscreen:path.join(base,'fullscreen.json') };
    loadPets();
    if(!pets.size && !preserveConfig){
      const asset=randomUUID()+'.png';
      fs.copyFileSync(path.join(__dirname,'../picture/amadeus-default.png'),path.join(storage.assets,asset));
      const area=screen.getPrimaryDisplay().workArea;
      const pet={id:randomUUID(),asset,name:'Kurisu',width:1254,height:1254,size:259,
        visible:true,x:area.x+area.width-300,y:area.y+area.height-290};
      pets.set(pet.id,pet);
      savePets();
    }
    primaryId=([...pets.values()].find(p=>library.matchesArtwork(p,storage.assets)) || pets.values().next().value)?.id;
    if(primary())primary().name=app.getName();
    let enabled=process.platform==='win32';
    if (enabled && fs.existsSync(storage.fullscreen)) {
      try { enabled=JSON.parse(fs.readFileSync(storage.fullscreen,'utf8'))!==false; }
      catch(error) { console.warn('Invalid fullscreen preference',error.message); }
    }
    setFullscreenMode(enabled);
    hotkeyRegistered = globalShortcut.register(HOTKEY, togglePetsVisibility);
    if (!hotkeyRegistered) console.warn(`${HOTKEY_LABEL} is already registered by another application.`);
    createTray().catch(error => console.error('Could not create the desktop pet tray:', error));
  });
} else app.quit();

// Keep the background process alive even if the manager and all pets are closed.
app.on('window-all-closed', () => {});

app.on('before-quit', () => {
  quitting = true;
  clearTimeout(startupTimer);
  stopWatcher?.();
  closePetMenu();
  clearInterval(hitTestTimer);
  for (const id of motions.keys()) stopMotion(id);
  for (const id of zooms.keys()) stopZoom(id);
  for (const id of drags.keys()) stopDrag(id);
  if (storage) savePets();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (tray && !tray.isDestroyed()) tray.destroy();
});
