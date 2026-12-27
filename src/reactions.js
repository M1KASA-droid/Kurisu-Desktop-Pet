// Coordinates are relative to the original square artwork, not the effects stage.
function createReactions() {
  const clamp = t => Math.max(0,Math.min(1,t));
  const smooth = t => {const v=clamp(t);return v*v*(3-2*v);};
  let lookX=0,lookY=0,turn=0,pat=0,anger=0,sleep=0;
  let targetX=0,targetY=0,head=0,lastMove=-Infinity,lastFrame;
  let patEnd=0,angryEnd=0,woke=-Infinity,idle=0;
  let stroke,clicks=[],dodgeAt=0,cooldown=0,occupied=false;
  function observe(data,time) {
    const {x,y,moved,busy}=data;
    occupied=busy;
    if (idle>=60 && data.idle<60) woke=time;
    idle=data.idle;
    if (moved) lastMove=time;
    const dx=x-.475,dy=y-.36;
    targetX=dx/Math.hypot(.24,dx);
    targetY=dy/Math.hypot(.25,dy);
    head=targetX*smooth((Math.hypot(dx,dy)-.55)/1.4);
    if (busy || y<.038 || y>.235 || ((x-.478)/.225)**2+((y-.21)/.192)**2>1) {
      stroke=null;
      return;
    }
    if (!moved) return;
    if (!stroke || time-stroke.time>550) {
      stroke={edge:x,dir:0,time};
      return;
    }
    const s=stroke, diff=x-s.edge;
    s.time=time;
    if (s.dir && s.dir*diff>0) s.edge=x;
    else if (Math.abs(diff)>.095) {
      if (s.dir && time>angryEnd) patEnd=time+1750;
      s.dir=Math.sign(diff);
      s.edge=x;
    }
  }
  function click(time,double) {
    stroke=null;
    if (time<cooldown) return;
    clicks=clicks.filter(at=>time-at<3600);
    clicks.push(time);
    if (clicks.length>=3) {angryEnd=time+2000;patEnd=0;}
    // Wait out the second-click window before moving the target.
    dodgeAt=clicks.length>=4 ? time+(double?650:470) : 0;
  }
  function sample(time) {
    const dt=Math.max(0,Math.min(100,time-(lastFrame??time-28)));
    lastFrame=time;
    const lerp=(a,b,ms)=>a+(b-a)*(1-Math.exp(-dt/ms));
    const quiet=smooth((time-lastMove-1650)/1250);
    const wake=time-woke;
    const startle=wake>=0 && wake<680 ? Math.sin(Math.PI*wake/340)*Math.exp(-wake/310) : 0;
    const tired=smooth((idle-60)/60);
    sleep=lerp(sleep,tired,idle<60?58:680);
    pat=lerp(pat,time<patEnd?1:0,time<patEnd?95:165);
    anger=lerp(anger,time<angryEnd?1:0,130);
    const focus=(1-.85*quiet)*(1-sleep)*(1-pat);
    lookX=lerp(lookX,targetX*focus,90);
    lookY=lerp(lookY,targetY*focus,90);
    turn=lerp(turn,head*focus,240);
    const nod=(1-Math.cos(time*.0025))*.5;
    const doze=sleep*(.42+.58*nod);
    const close=Math.max(pat,anger*.32,doze,smooth((sleep-.75)/.23));
    if(time>angryEnd) dodgeAt=0;
    const dodge=!!dodgeAt && time>=dodgeAt && !occupied;
    if (dodge) {dodgeAt=0;clicks=[];cooldown=time+2300;angryEnd=time+1350;}
    return {lookX,lookY,turn,pat,anger,sleep,close,startle,dodge,
      tilt:turn*.043+pat*.052+sleep*.085-anger*.046,
      dip:doze*22+pat*9-anger*6-startle*45,
      pause:idle>=60 || wake<1100 || (time<patEnd+420 && patEnd>0) || time<angryEnd,
      wake, time};
  }
  return {observe,click,sample};
}

function drawReaction(ctx, size, r) {
  const asleep=r.sleep>.85, alert=r.wake>=0 && r.wake<650;
  if (!alert && !asleep && r.anger<.06 && r.pat<.06) return;
  ctx.save();
  ctx.scale(size/1254,size/1254);
  ctx.translate(945,152+9*Math.sin(r.time/220));
  ctx.lineCap='round';ctx.lineJoin='round';
  if (alert || asleep) {
    ctx.font='bold 94px "Segoe UI"';
    ctx.globalAlpha=alert?Math.min(1,(650-r.wake)/260):Math.min(1,(r.sleep-.85)*7);
    ctx.lineWidth=13;ctx.strokeStyle='white';ctx.fillStyle=alert?'#ed8534':'#6372ba';
    const letters=alert?'!':'zzZ';
    for (let i=0;i<letters.length;i++) {
      ctx.save();ctx.translate(i*42,-i*42);ctx.scale(alert?1:.51+.18*i,alert?1:.51+.18*i);
      ctx.strokeText(letters[i],0,0);ctx.fillText(letters[i],0,0);ctx.restore();
    }
  } else {
    const mad=r.anger>r.pat;
    ctx.globalAlpha=Math.max(r.anger,r.pat);
    ctx.beginPath();
    if (mad) {
      for(let i=0;i<4;i++){
        ctx.moveTo(10,-39);ctx.quadraticCurveTo(8,-10,39,-10);ctx.rotate(Math.PI/2);
      }
    } else {
      ctx.moveTo(0,39);ctx.bezierCurveTo(-90,-20,-29,-66,0,-29);
      ctx.bezierCurveTo(29,-66,90,-20,0,39);
    }
    ctx.lineWidth=mad?26:13;ctx.strokeStyle='white';ctx.stroke();
    if(mad){ctx.lineWidth=13;ctx.strokeStyle='#e74439';ctx.stroke();}
    else {ctx.fillStyle='#ff6786';ctx.fill();}
  }
  ctx.restore();
}
if (typeof module !== 'undefined') module.exports=createReactions;
