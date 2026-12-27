const { app, BrowserWindow, globalShortcut, nativeImage, screen, Tray } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHitMask, visibleImageBounds, hitTestAlpha, petMenuPosition, PET_MENU_SIZE } = require('../src/interaction');
const { parsePetRecords } = require('../src/pet-config');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'desktop-pet-drag-'));
process.env.DESKTOP_PET_DATA_DIR = profile;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const isManager = window => window.webContents.getURL().split('?')[0].endsWith('/manager.html');
let toggleAllPets;
let trayMenu;
const originalTrayMenu = Tray.prototype.setContextMenu;
Tray.prototype.setContextMenu = function(menu) { trayMenu = menu; return originalTrayMenu.call(this, menu); };
globalShortcut.register = (accelerator, callback) => {
  assert.equal(accelerator, 'Control+Alt+P');
  toggleAllPets = callback;
  return true;
};
require('../src/chrome').startBridge = () => {};
const fixture = process.env.DESKTOP_PET_TEST_IMAGE || path.join(profile, 'sample.png');
if (!process.env.DESKTOP_PET_TEST_IMAGE) {
  const pixels = Buffer.alloc(112 * 140 * 4, 180);
  fs.writeFileSync(fixture, nativeImage.createFromBitmap(pixels, { width: 112, height: 140 }).toPNG());
}
fs.mkdirSync(path.join(profile,'assets'));
fs.copyFileSync(fixture,path.join(profile,'assets/test.png'));
const {width,height}=nativeImage.createFromPath(fixture).getSize();
fs.writeFileSync(path.join(profile,'pets.json'),JSON.stringify([{id:'test',asset:'test.png',visible:true,x:500,y:400,size:180,width,height}]));
fs.writeFileSync(path.join(profile,'fullscreen.json'),'false');
require('../src/main');

async function waitFor(condition) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = condition();
    if (result) return result;
    await delay(50);
  }
  throw new Error('Timed out waiting for the desktop pet window');
}

app.whenReady().then(async () => {
  const record = { id: 'sample', asset: 'sample.png', visible: true };
  assert.deepEqual(parsePetRecords(JSON.stringify([record])), [record]);
  assert.deepEqual(parsePetRecords(JSON.stringify([{ value: [record], Count: 1 }])), [record]);
  console.log('PASS: normal and PowerShell-wrapped pet configurations');
  const maskPixels = Buffer.alloc(3 * 3 * 4);
  maskPixels[(1 * 3 + 1) * 4 + 3] = 255;
  const mask = createHitMask(maskPixels, 3, 3);
  assert.equal(mask.alpha.byteLength, 9);
  const testBounds = { x: 100, y: 50, width: 90, height: 90 };
  assert(hitTestAlpha(mask, testBounds, { x: 145, y: 95 }));
  assert(!hitTestAlpha(mask, testBounds, { x: 105, y: 55 }));
  assert(!hitTestAlpha(mask, testBounds, { x: 95, y: 95 }));
  assert.deepEqual(visibleImageBounds(mask, testBounds), { x: 130, y: 80, width: 30, height: 30 });
  console.log('PASS: transparent pixels and points outside the pet are click-through');
  const area = { x: 0, y: 0, width: 1000, height: 700 };
  assert.deepEqual(petMenuPosition({ x: 100, y: 100, width: 200, height: 200 }, area), { x: 304, y: 73 });
  assert.deepEqual(petMenuPosition({ x: 780, y: 100, width: 200, height: 200 }, area), { x: 588, y: 73 });
  console.log('PASS: context menu positions to the side, using the screen edge as a limit');
  await waitFor(() => trayMenu);
  assert(!BrowserWindow.getAllWindows().some(isManager), 'Startup must not open the manager.');
  const firstRun = trayMenu.items.find(item => item.label === '打开 Kurisu 管理器');
  assert(firstRun, 'The tray must open the manager.');
  firstRun.click({}, null, null);
  let manager = await waitFor(() => BrowserWindow.getAllWindows().find(isManager));
  await waitFor(() => !manager.webContents.isLoading());
  await manager.webContents.executeJavaScript('window.desktopPet.save({size:166})');
  const petWindow = await waitFor(() => BrowserWindow.getAllWindows().find(window => window !== manager));
  await waitFor(() => !petWindow.webContents.isLoading());
  const before = petWindow.getBounds();
  let shapeUpdates = 0;
  let boundsUpdates = 0;
  const boundsTimes = [];
  const originalSetShape = petWindow.setShape.bind(petWindow);
  petWindow.setShape = rectangles => { shapeUpdates++; originalSetShape(rectangles); };
  const originalSetBounds = petWindow.setBounds.bind(petWindow);
  petWindow.setBounds = bounds => { boundsUpdates++; boundsTimes.push(performance.now()); originalSetBounds(bounds); };
  const display = screen.getDisplayMatching(before);
  console.log(`Display scale: ${display.scaleFactor}; refresh: ${display.displayFrequency} Hz; before drag: ${before.width}×${before.height}`);
  const run = code => petWindow.webContents.executeJavaScript(code);
  const visualScale = () => run('new DOMMatrixReadOnly(getComputedStyle(document.getElementById("character")).transform === "none" ? undefined : getComputedStyle(document.getElementById("character")).transform).a');
  petWindow.focus();
  const [pressWidth, pressHeight] = petWindow.getContentSize();
  const leftPress = { x: Math.round(pressWidth / 2), y: Math.round(pressHeight / 2), button: 'left', clickCount: 1 };
  petWindow.webContents.sendInputEvent({ ...leftPress, type: 'mouseDown' });
  await delay(150);
  assert(Math.abs(await visualScale() - 0.86) < 0.03, 'Holding left must compress the pet.');
  await delay(150);
  assert(Math.abs(await visualScale() - 0.86) < 0.03, 'The pet must stay compressed while the button is held.');
  petWindow.webContents.sendInputEvent({ ...leftPress, type: 'mouseUp' });
  await delay(230);
  assert(Math.abs(await visualScale() - 1) < 0.01, 'Releasing left must restore the normal size.');
  console.log('PASS: mouse-down compresses and holds; release restores normal size');
  await run('window.desktopPet.dragStart({x: 500, y: 500})');
  const sizes = [];
  for (let step = 1; step <= 70; step++) {
    await run(`window.desktopPet.dragMove({x: ${500 - step * 2}, y: ${500 - step}})`);
    await delay(4);
    const bounds = petWindow.getBounds();
    sizes.push([bounds.width, bounds.height]);
  }
  await run('window.desktopPet.dragEnd()');
  await delay(120);
  const after = petWindow.getBounds();
  console.log(`After 70 moves: ${after.width}×${after.height}; range: ${Math.min(...sizes.map(size => size[0]))}–${Math.max(...sizes.map(size => size[0]))} × ${Math.min(...sizes.map(size => size[1]))}–${Math.max(...sizes.map(size => size[1]))}`);
  assert.notDeepEqual([after.x, after.y], [before.x, before.y], 'The pet must actually move during the test.');
  for (const [width, height] of [...sizes, [after.width, after.height]]) {
    assert(Math.abs(width - before.width) <= 1 && Math.abs(height - before.height) <= 1, 'Dragging must not grow or shrink the window.');
  }
  console.log('PASS: repeated dragging keeps the desktop pet size stable');
  const work = display.workArea;
  const anchor = {x: after.x + 48, y: after.y + 48};
  await run(`window.desktopPet.dragStart(${JSON.stringify(anchor)})`);
  for (const corner of [
    {x:work.x, y:work.y},
    {x:work.x + work.width - 1, y:work.y + work.height - 1}
  ]) {
    await run(`window.desktopPet.dragMove(${JSON.stringify(corner)})`);
    await delay(55);
    const b = petWindow.getBounds();
    assert(b.x >= work.x - 1 && b.y >= work.y - 1);
    assert(b.x + b.width <= work.x + work.width + 1 && b.y + b.height <= work.y + work.height + 1);
    assert(Math.abs(b.x - (corner.x === work.x ? work.x : work.x + work.width - b.width)) <= 2);
    assert(Math.abs(b.y - (corner.y === work.y ? work.y : work.y + work.height - b.height)) <= 2);
  }
  await run(`window.desktopPet.dragMove(${JSON.stringify(anchor)});window.desktopPet.dragEnd({ ...${JSON.stringify(anchor)}, canceled:true })`);
  console.log('PASS: held drag stays within the work area before release');
  assert.equal(shapeUpdates, 0, 'Position-only dragging must not rebuild the silhouette.');
  const boundsCountAfterDrag = boundsUpdates;

  const resizePoint = { x: after.x + 30, y: after.y + 30, time: 1000 };
  await run(`window.desktopPet.dragStart(${JSON.stringify(resizePoint)}); window.desktopPet.resize(${JSON.stringify(resizePoint)}, -100); window.desktopPet.dragEnd(${JSON.stringify({...resizePoint, time: 1050})})`);
  await delay(190);
  assert(petWindow.getBounds().height > after.height, 'Holding left and scrolling up must enlarge the pet.');
  assert(boundsUpdates - boundsCountAfterDrag > 1, 'Wheel resize should use intermediate visual sizes.');
  assert.equal(shapeUpdates, 0, 'Resizing must not clip the rendered image with native window shapes.');
  const resized = petWindow.getBounds();
  const shapeCountAfterZoom = shapeUpdates;

  await run('window.desktopPet.dragStart({x:500,y:500,time:1500}); window.desktopPet.dragMove({x:540,y:500,time:1540}); window.desktopPet.dragMove({x:585,y:500,time:1580}); window.desktopPet.dragEnd({x:585,y:500,time:1590})');
  await delay(40);
  const normalRelease = petWindow.getBounds();
  await delay(220);
  assert.deepEqual(petWindow.getBounds(), normalRelease, 'A normal reposition must remain stationary after release.');

  await run('window.hits = []; window.desktopPet.onImpact(hit => window.hits.push([hit.edge, impactAnimation?.effect.getKeyframes()[1].transform]))');
  await run('window.desktopPet.dragStart({x:500,y:500,time:2000}); window.desktopPet.dragMove({x:540,y:450,time:2040}); window.desktopPet.dragMove({x:640,y:375,time:2080}); window.desktopPet.dragEnd({x:640,y:375,time:2090})');
  const initialThrow = petWindow.getBounds();
  const throwStartFrame = boundsTimes.length;
  await delay(220);
  assert.notDeepEqual([petWindow.getBounds().x, petWindow.getBounds().y], [initialThrow.x, initialThrow.y], 'A fast throw must continue moving after release.');
  const throwFrames = boundsTimes.slice(throwStartFrame);
  if (throwFrames.length > 1) console.log(`Initial flight window updates: ${Math.round((throwFrames.length - 1) * 1000 / (throwFrames.at(-1) - throwFrames[0]))} Hz`);
  let landed = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    await delay(100);
    const bounds = petWindow.getBounds();
    const floor = screen.getDisplayMatching(bounds).workArea;
    if (Math.abs(bounds.y + bounds.height - (floor.y + floor.height)) <= 2) {
      landed = true;
      // Rounded window bounds can reach the floor before the renderer receives the impact.
      if (await run("window.hits.some(([edge])=>edge==='bottom')")) break;
    }
  }
  assert(landed, 'The thrown pet must land at the bottom of the desktop work area.');
  const hits = await run('window.hits');
  console.log('Impacts:', hits);
  assert(hits.some(([edge, scale]) => edge === 'bottom' && scale?.includes('0.')), 'Landing should squash the sprite.');
  assert(Math.abs(petWindow.getBounds().height - resized.height) <= 1, 'Throwing must preserve the selected size.');
  assert.equal(shapeUpdates, shapeCountAfterZoom, 'Throwing must not clip the rendered image with native window shapes.');
  console.log('PASS: held-wheel resizing and fast-throw gravity/landing');

  toggleAllPets();
  assert(!petWindow.isVisible(), 'Ctrl+Alt+P must hide the desktop pet.');
  assert.equal((await manager.webContents.executeJavaScript('window.desktopPet.read()')).visible, true, 'Global hiding must preserve individual display preferences.');
  toggleAllPets();
  assert(petWindow.isVisible(), 'Ctrl+Alt+P must show the desktop pet again.');
  assert(petWindow.isAlwaysOnTop(), 'The revealed pet must remain always on top.');
  console.log('PASS: Ctrl+Alt+P temporarily toggles desktop pet visibility');

  manager.close();
  await waitFor(() => manager.isDestroyed());
  assert(!petWindow.isDestroyed() && petWindow.isVisible(), 'Closing manager must not close the desktop pet.');
  app.emit('second-instance', {}, ['electron', app.getAppPath()]);
  assert(!BrowserWindow.getAllWindows().some(isManager), 'Launching the desktop shortcut again must not open the manager.');
  petWindow.focus();
  const [rightWidth, rightHeight] = petWindow.getContentSize();
  const rightClick = { x: Math.round(rightWidth / 2), y: Math.round(rightHeight / 2), button: 'right', clickCount: 1 };
  petWindow.webContents.sendInputEvent({ ...rightClick, type: 'mouseDown' });
  await delay(150);
  assert(Math.abs(await visualScale() - 0.86) < 0.03, 'Holding right must compress the pet before opening the menu.');
  petWindow.webContents.sendInputEvent({ ...rightClick, type: 'mouseUp' });
  await delay(35);
  assert(await run('document.getElementById("character").getAnimations().length > 0'), 'Right-click should animate the pet as well as open the menu.');
  let openedMenu = await waitFor(() => BrowserWindow.getAllWindows().find(window => window.getTitle() === 'Kurisu menu' && window.isVisible()));
  await waitFor(() => !openedMenu.webContents.isLoading());
  const image = nativeImage.createFromPath(fixture);
  const imageSize = image.getSize();
  const scale = 480 / Math.max(imageSize.width, imageSize.height);
  const maskWidth = Math.max(1, Math.round(imageSize.width * scale));
  const maskHeight = Math.max(1, Math.round(imageSize.height * scale));
  const imageMask = createHitMask(image.resize({ width: maskWidth, height: maskHeight }).toBitmap(), maskWidth, maskHeight);
  const menuBounds = visibleImageBounds(imageMask, petWindow.getBounds());
  const popupBounds = openedMenu.getBounds();
  const expected = petMenuPosition(menuBounds, screen.getDisplayMatching(petWindow.getBounds()).workArea, popupBounds);
  console.log(`Pet visible bounds: ${JSON.stringify(menuBounds)}; menu bounds: ${JSON.stringify(popupBounds)}; expected: ${JSON.stringify(expected)}`);
  assert(Math.abs(popupBounds.x - expected.x) <= 2 && Math.abs(popupBounds.y - expected.y) <= 2, 'Menu must use the same screen coordinate space as the pet.');
  assert(Math.abs(popupBounds.width - PET_MENU_SIZE.width) <= 8, 'Windows DPI rounding must not significantly change the menu width.');
  assert.deepEqual(await openedMenu.webContents.executeJavaScript('Array.from(document.querySelectorAll("main button:not([hidden])"), button => button.innerText.trim())'), ['打开 Kurisu 管理器', '和 Kurisu 聊天', '打开文件夹', '查看额度', '退出 Kurisu']);
  assert(await openedMenu.webContents.executeJavaScript('Array.from(document.querySelectorAll("main button:not([hidden])")).every(b => b.querySelector("svg") && b.scrollWidth <= b.clientWidth && b.offsetTop + b.offsetHeight <= innerHeight)'), 'Menu icons and text must fit inside the popup.');
  await openedMenu.webContents.executeJavaScript('document.getElementById("open").click()');
  manager = await waitFor(() => BrowserWindow.getAllWindows().find(isManager));
  await waitFor(() => !manager.webContents.isLoading());
  console.log('PASS: closing manager leaves pets running; opening it again recreates the manager');
  const actualQuit = app.quit.bind(app);
  let quitRequests = 0;
  app.quit = () => { quitRequests++; };
  const currentBounds = petWindow.getBounds();
  const currentArea = screen.getDisplayMatching(currentBounds).workArea;
  const toRight = currentArea.x + currentArea.width - currentBounds.width - currentBounds.x;
  await run(`window.desktopPet.dragStart({x:100,y:100,time:3000}); window.desktopPet.dragMove({x:${100 + toRight},y:100,time:3300}); window.desktopPet.dragEnd({x:${100 + toRight},y:100,time:3600,canceled:true})`);
  await run('window.desktopPet.menu()');
  openedMenu = await waitFor(() => BrowserWindow.getAllWindows().find(window => window.getTitle() === 'Kurisu menu' && window.isVisible()));
  const rightEdgePet = visibleImageBounds(imageMask, petWindow.getBounds());
  const leftMenu = openedMenu.getBounds();
  const leftGap = rightEdgePet.x - (leftMenu.x + leftMenu.width);
  assert(leftGap >= 0 && leftGap <= 10, `Right-edge menu must open immediately to the left; gap was ${leftGap}px`);
  console.log(`Right-edge pet: menu switches left with a ${leftGap}px gap`);
  await openedMenu.webContents.executeJavaScript('document.getElementById("close").click()').catch(() => {});
  await waitFor(() => quitRequests === 1);
  assert.equal(quitRequests, 1, 'Close Kurisu must request application-wide quit.');
  const records = await manager.webContents.executeJavaScript('window.desktopPet.read()');
  assert.equal(records.visible, true, 'Quitting must not hide the saved pet.');
  console.log('PASS: right-click menu opens manager and requests application-wide exit');

  petWindow.focus();
  const [width, height] = petWindow.getContentSize();
  const position = { x: Math.round(width / 2), y: Math.round(height / 2), button: 'middle' };
  for (let click = 0; click < 2; click++) {
    petWindow.webContents.sendInputEvent({ ...position, type: 'mouseDown', clickCount: click + 1 });
    if (click === 0) {
      await delay(150);
      assert(Math.abs(await visualScale() - 0.86) < 0.03, 'Holding middle must compress the pet.');
    }
    petWindow.webContents.sendInputEvent({ ...position, type: 'mouseUp', clickCount: click + 1 });
    await delay(75);
    if (click === 0) {
      assert.equal(quitRequests, 1, 'A single middle-click must not quit the application.');
      assert(await run('document.getElementById("character").getAnimations().length > 0'), 'A single middle-click should animate the pet.');
    }
  }
  await waitFor(() => quitRequests === 2);
  assert.equal((await manager.webContents.executeJavaScript('window.desktopPet.read()')).visible, true);
  console.log('PASS: middle-button double-click requests application-wide exit');
  app.quit = actualQuit;
  app.once('will-quit', () => {
    const saved = JSON.parse(fs.readFileSync(path.join(profile, 'pets.json'), 'utf8'));
    assert.equal(saved[0].visible, true, 'The pet must remain visible on next launch.');
    console.log('PASS: quitting preserves the pet visibility for the next launch');
  });
  app.quit();
}).catch(error => {
  console.error(error);
  app.exit(1);
});
