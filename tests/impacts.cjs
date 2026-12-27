const assert = require('node:assert/strict');
const { advanceThrow } = require('../src/interaction');
const limits = { left: -22, right: 1120, top: -7, floor: 660 };
const dt = 1 / 120;

function simulate(x, y, vx, vy) {
  const state = { x, y, vx, vy, grounded: false };
  const hits = [];
  for (let i = 0; i < 1200; i++) {
    const done = advanceThrow(state, limits, dt, hit => hits.push(hit));
    assert(state.x >= limits.left && state.x <= limits.right);
    assert(state.y >= limits.top && state.y <= limits.floor);
    if (done) {
      assert.equal(state.y, limits.floor);
      assert.equal(state.vy, 0);
      return hits;
    }
  }
  assert.fail('Throw did not settle');
}

const corner = simulate(-21, -6, -1500, -1500);
assert.deepEqual(corner.slice(0, 2).map(hit => hit.edge), ['left', 'top']);
const landings = corner.filter(hit => hit.edge === 'bottom');
assert(landings.length > 1);
assert(landings.every((hit, i) => !i || hit.strength < landings[i - 1].strength));
assert.equal(simulate(1119, 660, 2000, 0)[0].edge, 'right');
const slide = {x: -21, y: 180, vx: -1800, vy: 250};
advanceThrow(slide, limits, dt);
advanceThrow(slide, limits, dt);
assert.equal(slide.x, limits.left);
assert(slide.y > 184 && slide.vx > 0);
console.log('PASS: corner, left/right walls, tangential motion, decreasing rebounds and rest');
