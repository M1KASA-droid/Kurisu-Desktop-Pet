// Draw in the character's original 1254px coordinates, before body motion.
function labCoat(c) {
  c.save();
  c.translate(350,530);
  c.lineJoin=c.lineCap='round';
  const ink='#402732', seam='#77768d', white='#fffefa', shade='#c7cde0';
  function path(d,fill,stroke=ink,width=4) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  const fabric=c.createLinearGradient(155,120,240,515);
  fabric.addColorStop(0,'#fffdfa');fabric.addColorStop(.55,'#f7f8ff');fabric.addColorStop(1,'#e1e5f2');
  // Open front, flared tails, contrasting lining and deep patch pockets.
  path('M235 84 Q194 90 181 108 Q154 141 150 197 L117 310 Q104 394 82 482 Q115 512 166 506 Q188 388 198 292 Q211 197 235 84Z',fabric);
  path('M331 78 Q375 88 385 122 L399 253 Q386 339 422 479 Q385 503 329 508 Q300 368 299 277 Q297 188 331 78Z',fabric);
  path('M113 332 Q135 355 167 361 L111 478 L140 396 L91 480Z M379 348 L388 469 L407 480 L384 370 L356 351Z M196 205 L179 479 L162 503 L195 292Z M303 208 L322 402 L332 481 L316 407 L302 300Z',shade,null);
  path('M88 477 Q122 498 165 495 M331 497 Q376 492 416 474 M193 273 Q179 398 158 502 M307 265 Q309 367 337 500',null,seam,2);
  path('M113 346 L172 359 L153 424 Q119 424 101 408Z M337 357 L393 337 L403 402 Q384 420 348 421Z','#f5f6ff',seam,3);
  path('M114 356 L169 368 M341 365 L394 347',null,shade,5);
  // Sleeves bend towards the pocket openings.
  path('M198 98 Q166 103 151 147 Q127 160 132 188 L114 213 Q103 219 109 244 Q62 281 92 329 L140 349 Q170 308 188 243 Q207 164 198 135',fabric);
  path('M360 100 Q389 104 410 157 Q440 176 425 202 Q449 228 437 260 Q459 308 409 346 L354 315 Q333 253 326 185 Q327 146 347 123',fabric);
  path('M150 151 Q191 150 194 194 Q174 169 150 151 M137 190 Q174 197 184 219 Q164 207 137 208 L113 225 L118 207Z M110 244 L151 226 L114 255 L104 273 L165 254 L151 272 Q178 277 156 316 L136 341 L90 321 Q98 297 134 292 L91 298Z M335 185 Q358 144 402 149 L370 168 L359 207 L423 194 L388 223 L429 212 L390 249 L376 264 Q413 252 435 285 Q444 308 406 337 L354 311Z',shade,null);
  path('M114 244 Q136 228 151 226 M131 252 Q171 251 171 283 M393 246 Q407 235 431 247 M368 217 Q385 204 405 205',null,seam,3);
  path('M89 322 Q105 298 141 303 L153 322 L111 364 Q93 351 89 322Z M348 319 Q355 297 378 298 Q406 305 415 338 L393 363Z',white);
  path('M99 338 Q117 311 145 316 M358 312 Q389 311 405 349',null,seam,3);
  path('M110 361 Q116 333 145 325 L149 337 L117 368Z M349 327 Q372 321 391 356 L383 366 L348 338Z','#ffe4d7',ink,3);
  path('M107 372 L155 325 L171 343 L116 386 M339 337 L345 324 L395 368 L387 381',white,seam,3);
  path('M106 372 L154 325 M345 324 L396 368',null,ink,4);
  // Lapels follow the shirt collar, leaving the tie unobstructed.
  path('M244 69 L205 95 L188 146 L205 149 L183 166 L193 270 Q214 148 244 69Z',white);
  path('M330 69 L370 98 L377 132 L356 138 L371 156 L304 264 Q300 166 330 69Z',white);
  path('M207 148 L230 99 L196 215 L185 168Z M354 137 L367 156 L310 240 L329 179Z','#e0e4f2',null);
  path('M205 149 L218 125 M356 138 L343 116',null,seam,2.5);
  for(const [x,y] of [[312,287],[318,344],[326,401]]){
    c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.fillStyle='#b0bacf';c.fill();c.strokeStyle=seam;c.lineWidth=2;c.stroke();
  }
  // A pen and a blue-edged ID badge.
  path('M157 185 L161 161 L169 162 L166 187','#3862a0',ink,2);
  path('M133 174 L181 184 L176 216 L128 204Z',white,seam,2);
  path('M133 174 L181 184 L179 192 L132 182Z','#557ba9',null);
  path('M140 192 L148 194 M155 196 L171 199 M155 202 L167 205',null,'#8899b4',3);
  c.restore();
}

function coatPixels(source) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1254;
  const c=canvas.getContext('2d');
  c.drawImage(source,0,0);
  labCoat(c);
  // Put the foreground lock back above the lapel.
  c.clip(new Path2D('M731 643 Q703 724 702 811 L732 757 Q765 677 779 628 L770 570Z'));
  c.drawImage(source,0,0);
  const pixels=c.getImageData(0,0,1254,1254).data;
  canvas.width=canvas.height=0;
  return pixels;
}

function createWardrobe(artwork,original) {
  const duration=1450;
  let coat, wearing=false, start=null, progress=0, sweep=0;
  let due=performance.now()+9000+Math.random()*11000;
  function change(now){
    if(start!==null)return;
    coat??=coatPixels(artwork);
    start=now;
    progress=0;
  }
  function update(now,available){
    if(start===null && available && now>=due)change(now);
    if(start===null)return false;
    progress=Math.min(1,Math.max(0,(now-start)/duration));
    const t=Math.max(0,Math.min(1,(progress-.12)/.73));
    const reveal=t*t*(3-2*t);
    sweep=525+585*(wearing?1-reveal:reveal);
    if(progress<1)return true;
    wearing=!wearing;
    start=null;
    due=now+28000+Math.random()*32000;
    return false;
  }
  function pose(r){
    if(start===null)return;
    const wave=Math.sin(progress*Math.PI);
    r.dip+=wave*(wearing?-10:14);
    r.tilt+=(wearing?-1:1)*.055*Math.sin(progress*2*Math.PI)*wave;
    r.close=Math.max(r.close,Math.max(0,1-Math.abs(progress-.43)*7));
    r.fabric={coat,sweep};
  }
  function glow(c,size){
    if(start===null)return;
    const alpha=Math.sin(Math.PI*progress);
    c.save();c.scale(size/1254,size/1254);
    const color=wearing?'#ffb876':'#8edaff';
    c.globalAlpha=alpha;
    const light=c.createLinearGradient(365,0,855,0);
    light.addColorStop(0,'transparent');light.addColorStop(.2,color);
    light.addColorStop(.5,'white');light.addColorStop(.8,color);light.addColorStop(1,'transparent');
    c.strokeStyle=light;c.shadowBlur=size*.026;c.shadowColor=color;
    c.beginPath();c.ellipse(610,sweep,243,34,-.09,0,Math.PI*2);c.lineWidth=6;c.stroke();
    for(let i=0;i<16;i++){
      const t=(progress*2+i*.618)%1;
      const angle=i*2.4+progress*(wearing?-2:2);
      const x=610+Math.cos(angle)*(215+55*t);
      const y=sweep+Math.sin(angle)*42+(wearing?1:-1)*t*150;
      c.save();c.translate(x,y);c.rotate(angle*.24);
      const r=Math.sin(Math.PI*t)*(i%3?11:21);
      c.scale(r,r);c.fillStyle=i%2?color:'#fffbea';
      c.beginPath();c.moveTo(0,-1.45);
      for(let j=0;j<4;j++){c.quadraticCurveTo(.11,-.11,1.45,0);c.rotate(Math.PI/2);}
      c.fill();c.restore();
    }
    c.restore();
  }
  return {change,update,pose,glow,get wearing(){return wearing;},
    get changing(){return start!==null;},
    get pixels(){return wearing && start===null?coat:original;},
    actionPixels(fullFrame){return fullFrame?coat:original;}};
}
