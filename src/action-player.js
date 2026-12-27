// Prepare just one upcoming clip, with a bounded queue of decoded frames.
function createActionPlayer(actions, stage, paintIdle, canvas, onRandomEnd, interval=4) {
  let randomClip=false, completed=false;
  const ctx = canvas.getContext('2d');
  const queue = [];
  const failed = new Set();
  let bag = [], lastName, worker, clip, current, timer, nextStart, deadline;
  let phase = 'idle', opacity = 0, fadeStart, fadeFrom, raf, watchdog;
  let browsing = false, pending, settling = false, resting = false;
  // Each decoded 1500 x 1500 frame occupies about 8.6 MiB.
  const fadeTime = 170, bufferSize = 4, preloadTime = 900;
  let remaining;
  function schedule(resume=false) {
    clearTimeout(timer);
    const delay=resume?remaining:undefined;
    remaining=undefined;
    if (!interval || resting || browsing || !actions.length || document.hidden || failed.size === actions.length) return;
    nextStart = performance.now() + (delay ?? interval*1000 + Math.random()*3000);
    timer = setTimeout(prepare, nextStart - performance.now() - preloadTime);
  }
  function configure(next,seconds){
    remaining=undefined;
    actions=next;
    interval=seconds;
    failed.clear();
    bag=[];
    const allowed=item=>actions.some(a=>a.name===item?.name);
    if(!allowed(pending))pending=null;
    if(clip && (!allowed(clip) || (randomClip && !interval))){
      if(phase==='idle'){stopDecoding();clip=null;}
      else {interrupt();return;}
    }
    if(phase==='idle' && (!clip || randomClip)){
      stopDecoding();
      clip=null;
      schedule();
    }
  }
  function prepare() {
    if (!bag.length) {
      bag = actions.filter(item => !failed.has(item.name));
      for (let i=bag.length-1;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length>1 && bag.at(-1).name === lastName) bag.unshift(bag.pop());
    }
    load(bag.pop(),true);
  }
  function load(item,random=false) {
    randomClip=random;
    clip = item;
    if (!clip) return;
    const outfit=paintIdle.wardrobe;
    const live=outfit.wearing || !item.url;
    const source = worker = new Worker(live?'coat-worker.js':'action-worker.js');
    const fail = message => {
      if (worker !== source) return;
      console.warn('Skipping action', clip.name, message);
      failed.add(clip.name);
      interrupt();
    };
    watchdog = setTimeout(() => fail('Decode timeout'), 15000);
    source.onerror = event => fail(event.message);
    source.onmessage = ({data}) => {
      if (worker !== source) return data.image?.close();
      if (data.error) return fail(data.error);
      clearTimeout(watchdog);
      watchdog = null;
      queue.push(data);
    };
    if(live){
      const size=Math.min(960,Math.max(480,Math.round(innerWidth*devicePixelRatio*1.6)));
      source.postMessage({name:item.name,size,regular:!outfit.wearing,
        pixels:outfit.actionPixels(outfit.wearing && item.fullFrame),frames:bufferSize});
    }else source.postMessage({url:clip.url, frames:bufferSize});
  }
  function stopDecoding() {
    clearTimeout(timer);
    clearTimeout(watchdog);
    watchdog = null;
    worker?.terminate();
    worker = null;
    for (const item of queue) item.image.close();
    queue.length = 0;
  }
  function finish() {
    const say=completed && randomClip && !pending && !document.hidden && !paintIdle.mini;
    const ended=clip?.name;
    completed=randomClip=false;
    current?.image.close();
    current = clip = null;
    phase = 'idle';
    settling = false;
    opacity = 0;
    if (pending && !document.hidden && !paintIdle.mini && !paintIdle.wardrobe.changing) {
      const item = pending;
      pending = null;
      nextStart = 0;
      load(item);
      return;
    }
    pending = null;
    schedule();
    if (say) onRandomEnd(ended);
  }
  function rest(value) {
    if (value === resting) return;
    resting = value;
    // Let a playing or explicitly selected clip finish, even during a reaction.
    if (phase !== 'idle' || (clip && nextStart === 0)) return;
    if (!value) return schedule(true);
    // A wardrobe change can occur more frequently than a long action interval.
    if(paintIdle.wardrobe.changing && nextStart>0 && !browsing){
      remaining=Math.max(preloadTime,nextStart-performance.now());
    }
    if (clip) bag.push(clip);
    stopDecoding();
    clip = null;
  }
  function browse(open) {
    if (browsing === open) return;
    browsing = open;
    if (phase !== 'idle') return;
    if (open) {
      // A menu can stay open indefinitely. Return the prepared clip to the bag.
      if (clip) bag.push(clip);
      stopDecoding();
      clip = null;
    } else schedule();
  }
  function play(name) {
    const item = actions.find(action => action.name === name);
    if (!item || document.hidden) return;
    browsing = false;
    failed.delete(name);
    pending = item;
    if (paintIdle.wardrobe.changing) return;
    if (phase !== 'idle') return interrupt();
    if (clip === item && worker) {
      randomClip=false;
      pending = null;
      nextStart = 0;
      return;
    }
    if (clip) bag.unshift(clip);
    bag = bag.filter(action => action !== item);
    stopDecoding();
    finish();
  }
  function beginReturn(now) {
    settling = true;
    fadeFrom = opacity;
    fadeStart = now;
    // If interrupted during fade-in, the visible idle layer is already moving.
    if (opacity === 1) paintIdle.resume(now);
  }
  function interrupt(now = performance.now(), natural=false) {
    if (paintIdle.wardrobe.changing) {
      pending = null;
      return;
    }
    completed=natural;
    if (phase === 'return') return;
    // Opening a menu during idle should not discard the next shuffled action.
    if (phase === 'idle' && worker && !failed.has(clip.name)) {
      bag.push(clip);
      stopDecoding();
      clip = null;
      schedule();
      return;
    }
    stopDecoding();
    if (!current || opacity === 0) return finish();
    phase = 'return';
    if (!settling) beginReturn(now);
  }
  function advance(now) {
    current?.image.close();
    current = queue.shift();
    const {index, count, duration, tail} = current;
    // Start the blend while the last two moving frames are still playing.
    // The idle motion continues through any padding without a second fade.
    if (!settling && index >= Math.max(1,count-tail-3)) beginReturn(now);
    if (index+queue.length+1 < count) worker.postMessage({frames:1});
    // The APNGs hold their first pose for gallery looping. Use that hold for blending.
    const delay = index === 0 ? fadeTime : duration || 1000/24;
    deadline = Math.max(deadline || now, now-15) + delay;
  }
  function tick(now) {
    paintIdle.update(now,phase==='idle' && !clip && !pending && !browsing);
    if(pending && phase==='idle' && !paintIdle.wardrobe.changing) {
      stopDecoding();
      finish();
    }
    if (!browsing && phase === 'idle' && now >= nextStart && queue.length && queue.length >= Math.min(bufferSize,queue[0].count)) {
      lastName = clip.name;
      phase = 'action';
      fadeStart = now;
      deadline = now;
      advance(now);
    }
    let changed = false;
    if (phase === 'action') {
      if (now >= deadline) {
        if (queue.length) { advance(now); changed = true; }
        else if (current.index+1 === current.count) interrupt(now,true);
        else if (!watchdog) watchdog = setTimeout(interrupt, 5000);
      }
      if (phase === 'action' && !settling && opacity < 1) {
        opacity = Math.min(1,(now-fadeStart)/fadeTime);
        changed = true;
      }
    }
    if (settling && opacity > 0) {
      opacity = fadeFrom*Math.max(0,1-Math.max(0,now-fadeStart)/fadeTime);
      if (phase === 'return' && !opacity) finish();
      changed = true;
    }
    const size = Math.min(960,Math.max(1,Math.round((paintIdle.mini?180:innerWidth)*devicePixelRatio)));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
      changed = true;
    }
    const scale = size/stage.side;
    // Idle is already sampled at display resolution. A fractional destination
    // would filter its linework a second time, especially at 125% DPI.
    const x = Math.round(stage.left*scale), y = Math.round(stage.top*scale);
    const side = Math.round(stage.source*scale);
    if ((opacity < 1 || settling) && paintIdle(now, side)) changed = true;
    if (changed) {
      const mix = opacity*opacity*(3-2*opacity);
      ctx.clearRect(0,0,size,size);
      if (mix < 1) {
        ctx.globalAlpha = 1-mix;
        ctx.drawImage(paintIdle.surface,x,y,side,side);
      }
      if (mix > 0) {
        ctx.globalAlpha = mix;
        ctx.globalCompositeOperation = 'lighter';
        if (clip.fullFrame) ctx.drawImage(current.image,x,y,side,side);
        else ctx.drawImage(current.image,0,0,size,size);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(x,y);
      drawReaction(ctx,side,paintIdle.pose);
      ctx.restore();
    }
    raf = requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(raf);
    if (document.hidden) { browsing = false; stopDecoding(); finish(); }
    else { schedule(); raf = requestAnimationFrame(tick); }
  }
  document.addEventListener('visibilitychange',visibility);
  visibility();
  return {interrupt, browse, play, rest, configure, get status() {
    return {phase, name:clip?.name, index:current?.index, count:current?.count, buffered:queue.length,
      settling, opacity, tail:current?.tail};
  }};
}
