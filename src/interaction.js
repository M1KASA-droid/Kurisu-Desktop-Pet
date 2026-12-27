const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function createHitMask(bitmap, width, height) {
  const alpha = new Uint8Array(width * height);
  let left = width;
  let top = height;
  let right = 0;
  let bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      alpha[i] = bitmap[i * 4 + 3];
      if (alpha[i] > 12) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x + 1);
        bottom = Math.max(bottom, y + 1);
      }
    }
  }
  return { width, height, alpha, sourceBounds: { left, top, right, bottom } };
}

function visibleImageBounds(mask, bounds) {
  if (!mask?.sourceBounds?.bottom) return bounds;
  const scale = Math.min(bounds.width / mask.width, bounds.height / mask.height);
  const originX = bounds.x + (bounds.width - mask.width * scale) / 2;
  const originY = bounds.y + (bounds.height - mask.height * scale) / 2;
  const { left, top, right, bottom } = mask.sourceBounds;
  const x = Math.floor(originX + left * scale);
  const y = Math.floor(originY + top * scale);
  return { x, y, width: Math.ceil(originX + right * scale) - x, height: Math.ceil(originY + bottom * scale) - y };
}

function hitTestAlpha(mask, bounds, point) {
  if (!mask?.alpha || !mask.sourceBounds.bottom) return false;
  const scale = Math.min(bounds.width / mask.width, bounds.height / mask.height);
  if (scale <= 0) return false;
  const x = Math.floor((point.x - bounds.x - (bounds.width - mask.width * scale) / 2) / scale);
  const y = Math.floor((point.y - bounds.y - (bounds.height - mask.height * scale) / 2) / scale);
  return x >= 0 && y >= 0 && x < mask.width && y < mask.height && mask.alpha[y * mask.width + x] > 12;
}

const PET_MENU_SIZE = { width: 188, height: 254 };

function petMenuPosition(bounds, area, menuSize = PET_MENU_SIZE, preferLeft = false) {
  const { width: menuWidth, height: menuHeight } = menuSize;
  const gap = 4;
  const right = area.x + area.width;
  const bottom = area.y + area.height;
  const centerY = bounds.y + (bounds.height - menuHeight) / 2;
  const y = Math.round(clamp(centerY, area.y, Math.max(area.y, bottom - menuHeight)));
  if (preferLeft && bounds.x - gap - menuWidth >= area.x) return { x: bounds.x - gap - menuWidth, y };
  if (bounds.x + bounds.width + gap + menuWidth <= right) return { x: bounds.x + bounds.width + gap, y };
  if (bounds.x - gap - menuWidth >= area.x) return { x: bounds.x - gap - menuWidth, y };
  const x = Math.round(clamp(bounds.x, area.x, Math.max(area.x, right - menuWidth)));
  if (bounds.y + bounds.height + gap + menuHeight <= bottom) return { x, y: bounds.y + bounds.height + gap };
  if (bounds.y - gap - menuHeight >= area.y) return { x, y: bounds.y - gap - menuHeight };
  // On unusually small displays, place it toward the side with more room.
  const rightSpace = right - bounds.x - bounds.width;
  const leftSpace = bounds.x - area.x;
  return { x: rightSpace >= leftSpace ? Math.max(area.x, right - menuWidth) : area.x, y };
}

function releaseVelocity(samples, releaseTime) {
  const last = samples.at(-1);
  if (!last || releaseTime - last.time > 60) return null;
  const first = samples.find(sample => last.time - sample.time <= 125 && last.time - sample.time >= 20);
  if (!first) return null;
  const seconds = (last.time - first.time) / 1000;
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  const speed = Math.hypot(dx, dy) / seconds;
  if (Math.hypot(dx, dy) < 55 || speed < 1250) return null;
  const recent = samples.find(sample => last.time - sample.time <= 65 && last.time - sample.time >= 16);
  if (!recent || Math.hypot(last.x - recent.x, last.y - recent.y) / ((last.time - recent.time) / 1000) < 1000) return null;
  const capped = Math.min(speed, 2400) / speed;
  return { vx: dx / seconds * capped, vy: dy / seconds * capped };
}

function advanceThrow(state, limits, dt, onHit) {
  const { left, right, top, floor } = limits;
  // Pause only the normal component while the sprite compresses against the surface.
  function contact(edge, speed) {
    if (speed < 145) return 0;
    const strength = Math.min(1, speed / 1750);
    const hold = 38 + 52 * strength;
    onHit?.({ edge, speed, strength, hold });
    return hold / 1000;
  }
  if (state.holdX > 0) state.holdX -= dt;
  else state.x += state.vx * dt;
  if (state.holdY > 0) state.holdY -= dt;
  else if (!state.grounded) {
    state.vy += 1700 * dt;
    state.y += state.vy * dt;
  }
  if ((state.x <= left && state.vx < 0) || (state.x >= right && state.vx > 0)) {
    state.x = clamp(state.x, left, right);
    state.holdX = contact(state.vx < 0 ? 'left' : 'right', Math.abs(state.vx));
    state.vx *= -0.64;
  }
  if (state.y <= top && state.vy < 0) {
    state.y = top;
    state.holdY = contact('top', -state.vy);
    state.vy = Math.abs(state.vy) * 0.58;
  }
  if (state.y >= floor && state.vy > 0) {
    state.y = floor;
    if (!state.grounded) {
      state.holdY = contact('bottom', state.vy);
      state.vy *= -0.63;
      state.vx *= 0.82;
      if (Math.abs(state.vy) < 100) { state.vy = 0; state.grounded = true; }
    }
  }
  state.vx *= Math.exp((state.grounded ? -5 : -0.35) * dt);
  return state.grounded && Math.abs(state.vx) < 20;
}

module.exports = { createHitMask, visibleImageBounds, hitTestAlpha, petMenuPosition, PET_MENU_SIZE, releaseVelocity, advanceThrow, clamp };
