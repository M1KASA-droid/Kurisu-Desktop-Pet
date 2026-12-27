// One worker per play. Terminating it cancels file reads and outstanding decodes.
let decoder, index = 0, count = 0, requested = 0, busy = false, tail = 0;

// stage.cjs encodes unchanged frames as a single transparent pixel at (0,0).
// Only count the final run; pauses inside an action are intentional.
function trailingHolds(bytes) {
  const view = new DataView(bytes);
  let holds = 0;
  for (let pos = 8; pos + 12 <= view.byteLength; pos += 12 + view.getUint32(pos)) {
    if (view.getUint32(pos+4) !== 0x6663544c) continue; // fcTL
    const p = pos+12;
    const unchanged = view.getUint32(p) === 1 && view.getUint32(p+4) === 1 &&
      view.getUint32(p+8) === 0 && view.getUint32(p+12) === 0 && view.getUint8(p+20) === 0;
    holds = unchanged ? holds+1 : 0;
  }
  return holds;
}
async function pump() {
  if (busy || !decoder) return;
  busy = true;
  try {
    while (requested && index < count) {
      requested--;
      const {image} = await decoder.decode({frameIndex:index});
      const duration = image.duration / 1000;
      self.postMessage({image, index, count, duration, tail}, [image]);
      index++;
    }
    if (index === count) decoder.close();
  } catch (error) {
    self.postMessage({error:error.message});
  } finally {
    busy = false;
  }
}

self.onmessage = ({data}) => {
  requested += data.frames;
  if (!data.url) return void pump();
  const request = new XMLHttpRequest();
  request.open('GET', data.url);
  request.responseType = 'arraybuffer';
  request.onerror = () => self.postMessage({error:'Cannot read action'});
  request.onload = async () => {
    try {
      const bytes = request.response;
      tail = trailingHolds(bytes);
      decoder = new ImageDecoder({type:'image/png', data:bytes, transfer:[bytes], preferAnimation:true});
      await decoder.tracks.ready;
      count = decoder.tracks.selectedTrack.frameCount;
      if (count < 2) throw Error('Expected an animated PNG');
      await pump();
    } catch (error) {
      self.postMessage({error:error.message});
    }
  };
  request.send();
};
