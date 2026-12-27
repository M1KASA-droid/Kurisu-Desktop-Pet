const character = document.getElementById('character');
const api = window.desktopPet;
let active = null;
let lastMiddleClick = null;
let lastLeftClick = null;
let lastCursor = null;

const artwork = character.querySelector('img');
let player, stage, reactions, wardrobe;
let miniMode=false, peek;
let playlist;
api.onPlaylist((actions,interval)=>{
  playlist={actions,interval};
  player?.configure(actions,interval);
});
api.initialize().then(({ still, idle, actions, interval, stage:layout }) => {
  if (idle) {
    stage = layout;
    playlist??={actions,interval};
    artwork.addEventListener('load', () => startIdle(playlist.actions), {once:true});
  }
  artwork.src = still;
});

function startIdle(actions) {
  reactions = createReactions();
  const circle=circleGesture();
  let manual=false;
  api.onAttention(data=>{
    const now=performance.now(),busy=data.busy || !!active;
    reactions.observe({...data,busy},now);
    if(circle({...data,busy:busy || miniMode || document.hidden || wardrobe?.changing || manual},now)){
      manual=true;
      player?.rest(true);
    }
  });
  const source = document.createElement('canvas');
  source.width = source.height = 1254;
  const context = source.getContext('2d');
  context.drawImage(artwork, 0, 0);
  const pixels = context.getImageData(0, 0, 1254, 1254).data;
  wardrobe=createWardrobe(artwork,pixels);
  source.width = source.height = 0;
  const surface = document.createElement('canvas');
  const output = surface.getContext('2d');
  let start = performance.now(), resumeAt = -Infinity, cycle = 0;
  const interval = 1000 / idleMotion.fps;
  let frame, previous;
  function paint(now, width) {
    const index = Math.max(0,Math.floor((now - start) / interval));
    const size = Math.min(640,width);
    if (previous === index && frame?.width === size) return false;
    previous = index;
    if (!frame || frame.width !== size) {
      surface.width = surface.height = size;
      frame = output.createImageData(size, size);
    }
    const progress = Math.min(1,Math.max(0,(now-resumeAt)/480));
    const gain = progress*progress*(3-2*progress);
    idleMotion.render(index % idleMotion.n, size, wardrobe.pixels, frame.data, gain, paint.pose);
    output.putImageData(frame, 0, 0);
    wardrobe.glow(output,size);
    return true;
  }
  paint.surface = surface;
  paint.wardrobe = wardrobe;
  paint.update = (now,available) => {
    const pose=paint.pose=reactions.sample(now);
    if(manual && available && !miniMode && !active){
      wardrobe.change(now);
      manual=false;
    }
    const changing=wardrobe.update(now,available && !miniMode && !pose.pause && !active);
    wardrobe.pose(pose);
    player.rest(manual || miniMode || pose.pause || changing);
    if (pose.dodge && !active && !miniMode) api.dodge();
    if (miniMode) {
      peek=miniView.pose(miniMode);
      canvas.style.transform='translate('+(peek.x-90)+'px,'+(peek.y-62)+'px) rotate('+peek.angle+'rad) scale('+peek.scale+')';
    }
  };
  paint.resume = now => {
    previous = undefined;
    resumeAt = now;
    start = now - idleMotion.entryFrame(cycle++)*interval;
  };
  const canvas = document.createElement('canvas');
  character.replaceChildren(canvas);
  player = createActionPlayer(actions,stage,paint,canvas,api.speak,playlist.interval);
  api.onMini(dock=>{
    if(dock)manual=false;
    miniMode=dock;
    paint.mini=!!dock;
    character.classList.toggle('mini',!!dock);
    if(dock){player.rest(true);player.interrupt();peek=miniView.pose(dock);}
    else canvas.style.transform='';
    previous=undefined;
    character.style.transformOrigin='center';
    if(!dock) animateScale([.72,1.02,1],240);
    else visualAnimation?.cancel();
  });
  api.onBrowse(player.browse);
  api.onPlay(player.play);
}

function point(event) { return { x: event.screenX, y: event.screenY, time: event.timeStamp }; }

let hitPixels;
let hitWidth;
let hitHeight;
artwork.addEventListener('load', () => {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 480 / Math.max(artwork.naturalWidth, artwork.naturalHeight));
  hitWidth = canvas.width = Math.max(1, Math.round(artwork.naturalWidth * scale));
  hitHeight = canvas.height = Math.max(1, Math.round(artwork.naturalHeight * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(artwork, 0, 0, hitWidth, hitHeight);
  const rgba = context.getImageData(0, 0, hitWidth, hitHeight).data;
  hitPixels = new Uint8Array(hitWidth * hitHeight);
  for (let i=0; i<hitPixels.length; i++) hitPixels[i] = rgba[i*4+3];
  canvas.width = canvas.height = 0;
});

function isVisiblePixel(event) {
  if (!hitPixels) return false;
  if (miniMode) {
    const q=miniView.source(peek,event.clientX,event.clientY);
    return q.x>=0 && q.x<1 && q.y>=0 && q.y<1 &&
      hitPixels[Math.floor(q.y*hitHeight)*hitWidth+Math.floor(q.x*hitWidth)]>12;
  }
  // The static artwork is the only hit mask, even during CSS presses or impacts.
  const rect = stage ? { x:innerWidth*stage.left/stage.side, y:innerHeight*stage.top/stage.side,
    width:innerWidth*stage.source/stage.side, height:innerHeight*stage.source/stage.side }
    : {x:0,y:0,width:innerWidth,height:innerHeight};
  const scale = Math.min(rect.width / hitWidth, rect.height / hitHeight);
  const x = Math.floor((event.clientX - rect.x - (rect.width - hitWidth * scale) / 2) / scale);
  const y = Math.floor((event.clientY - rect.y - (rect.height - hitHeight * scale) / 2) / scale);
  return x >= 0 && y >= 0 && x < hitWidth && y < hitHeight && hitPixels[y * hitWidth + x] > 12;
}

document.addEventListener('mousemove', event => {
  if (active) return;
  const next = point(event);
  if (lastCursor?.x === next.x && lastCursor?.y === next.y) return;
  lastCursor = next;
  api.cursor(next);
});

let visualAnimation;
let impactAnimation;

api.onImpact(({ edge, strength, hold, box, size }) => {
  if (active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const side = edge === 'left' || edge === 'right';
  const x = edge === 'left' ? 0 : edge === 'right' ? 1 : 0.5;
  const y = edge === 'top' ? 0 : edge === 'bottom' ? 1 : 0.5;
  const px = (box.x + x*box.width)/size.width, py = (box.y + y*box.height)/size.height;
  const origin = stage
    ? `${100*(stage.left+px*stage.source)/stage.side}% ${100*(stage.top+py*stage.source)/stage.side}%`
    : `${100*px}% ${100*py}%`;
  // Keep the contact point fixed and limit stretching to the image's transparent margins.
  function room(start, length, total, anchor) {
    const before = anchor ? start / (length * anchor) : Infinity;
    const after = anchor < 1 ? (total - start - length) / (length * (1 - anchor)) : Infinity;
    return 1 + Math.max(0, Math.min(before, after));
  }
  const maxX = room(box.x, box.width, size.width, x);
  const maxY = room(box.y, box.height, size.height, y);
  const depth = 0.055 + 0.295 * strength;
  const duration = hold + 185 + 95 * strength;
  function pose(offset, amount) {
    const normal = 1 - depth * amount;
    const tangent = 1 + depth * amount * 0.56;
    const sx = Math.min(maxX, side ? normal : tangent);
    const sy = Math.min(maxY, side ? tangent : normal);
    return { offset, transformOrigin: origin, transform: `scale(${sx}, ${sy})`, easing: 'ease-out' };
  }
  const start = getComputedStyle(character).transform;
  visualAnimation?.cancel();
  visualAnimation = null;
  impactAnimation?.cancel();
  impactAnimation = character.animate([
    { ...pose(0, 0), transform: start },
    pose(hold * 0.68 / duration, 1), pose(hold / duration, 0.96),
    pose(0.49, -0.44), pose(0.71, 0.2), pose(0.87, -0.065), pose(1, 0)
  ], { duration });
});

function currentScale() {
  const transform = getComputedStyle(character).transform;
  return transform === 'none' ? 1 : new DOMMatrixReadOnly(transform).a;
}

function animateScale(scales, duration, hold = false) {
  visualAnimation?.cancel();
  const animation = character.animate(scales.map(scale => ({ transform: `scale(${scale})` })), {
    duration, easing: 'cubic-bezier(0.2, 0.8, 0.35, 1)', fill: 'both'
  });
  visualAnimation = animation;
  if (!hold) animation.finished.then(() => {
    if (visualAnimation === animation) {
      animation.cancel();
      visualAnimation = null;
    }
  }, () => {});
}

function pressVisual() {
  impactAnimation?.cancel();
  animateScale([currentScale(), 0.86], 95, true);
}

function releaseVisual(quickClick) {
  const scale = currentScale();
  // A very fast click may end before the press animation has rendered.
  // Complete its compression briefly, then return to the normal scale.
  if (quickClick && scale > 0.94) animateScale([scale, 0.86, 1], 220);
  else animateScale([scale, 1], 170);
}

character.addEventListener('pointerdown', event => {
  if (active || event.button < 0 || !isVisiblePixel(event)) return;
  event.preventDefault();
  if (event.button === 2) player?.interrupt();
  if (event.button !== 1) lastMiddleClick = null;
  if (event.button !== 0) lastLeftClick = null;
  const start = point(event);
  active = { id: event.pointerId, button: event.button, start, moved: false, resized: false };
  character.setPointerCapture(event.pointerId);
  // Compress toward a visible pixel so transparent padding cannot push feet below the taskbar.
  character.style.transformOrigin = `${100 * event.clientX / innerWidth}% ${100 * event.clientY / innerHeight}%`;
  pressVisual();
  if (active.button === 0) api.dragStart(start);
  else api.pointerHold(true);
});

character.addEventListener('pointermove', event => {
  if (!active || active.id !== event.pointerId) return;
  const next = point(event);
  if (Math.hypot(next.x - active.start.x, next.y - active.start.y) > 4) active.moved = true;
  if (active.button === 0 && active.moved) api.dragMove(next);
});

character.addEventListener('wheel', event => {
  if (!active || active.button !== 0 || !event.deltaY) return;
  event.preventDefault();
  active.resized = true;
  api.resize(point(event), event.deltaY);
}, { passive: false });

function endGesture(event, canceled = false) {
  if (!active || active.id !== event.pointerId) return;
  const gesture = active;
  active = null;
  releaseVisual(!canceled && !gesture.moved && !gesture.resized);
  if (character.hasPointerCapture(event.pointerId)) character.releasePointerCapture(event.pointerId);
  if (gesture.button === 0) api.dragEnd({ ...point(event), canceled });
  else api.pointerHold(false);
  if (canceled || gesture.moved || gesture.resized) {
    lastLeftClick = null;
    if (gesture.button === 1) lastMiddleClick = null;
    return;
  }
  if (gesture.button === 0) {
    const now = point(event);
    const double = lastLeftClick && now.time - lastLeftClick.time <= 450 &&
        Math.hypot(now.x - lastLeftClick.x, now.y - lastLeftClick.y) <= 14;
    reactions?.click(performance.now(),double);
    if (double) {
      lastLeftClick = null;
      player?.interrupt();
      api.menu('shortcuts');
    } else lastLeftClick = now;
  } else if (gesture.button === 2) api.menu();
  else if (gesture.button === 1) {
    const now = point(event);
    if (lastMiddleClick && now.time - lastMiddleClick.time <= 450 && Math.hypot(now.x - lastMiddleClick.x, now.y - lastMiddleClick.y) <= 14) {
      lastMiddleClick = null;
      api.closePet();
    } else lastMiddleClick = now;
  }
}

character.addEventListener('pointerup', event => endGesture(event));
character.addEventListener('pointercancel', event => endGesture(event, true));
character.addEventListener('lostpointercapture', event => endGesture(event, true));
character.addEventListener('contextmenu', event => event.preventDefault());
window.addEventListener('blur', () => {
  lastLeftClick = null;
  if (!active) return;
  endGesture({ pointerId: active.id, screenX: active.start.x, screenY: active.start.y, timeStamp: performance.now() }, true);
});
