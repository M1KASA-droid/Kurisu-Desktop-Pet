const miniView=(()=>{
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

const holdMs = 400;
const side = 88;
const edges = ['left','right','top','floor'];
function touching(pet, limits, drag) {
  const distances = [pet.x-limits.left,limits.right-pet.x,pet.y-limits.top,limits.floor-pet.y];
  const movement = [drag.x-pet.x,pet.x-drag.x,drag.y-pet.y,pet.y-drag.y];
  // Sliding along the taskbar shouldn't dock a pet already standing on it.
  const candidates = edges.filter((edge,i)=>distances[i]<=2 &&
    (movement[i]>3 || drag.edge===edge || drag.push?.[i]>5));
  return candidates.includes(drag.edge) ? drag.edge :
    candidates.sort((a,b)=>movement[edges.indexOf(b)]-movement[edges.indexOf(a)])[0];
}
function dock(edge,area,point) {
  const right=area.x+area.width-side, bottom=area.y+area.height-side;
  return {width:side,height:side,
    x:edge==='left'?area.x:edge==='right'?right:clamp(Math.round(point.x-side/2),area.x,right),
    y:edge==='top'?area.y:edge==='floor'?bottom:clamp(Math.round(point.y-side/2),area.y,bottom)};
}
function inward(edge,dx,dy) {
  return {left:dx,right:-dx,top:dy,floor:-dy}[edge];
}
// The head centre is (90,62) on the 180px animation stage. Place the
// shoulders beyond the dock edge and keep the crown reachable when hiding.
function pose({edge,since},now=Date.now()){
  const t=Math.max(0,now-since)/1000;
  const ease=x=>{const k=clamp(x,0,1);return k*k*(3-2*k);};
  const cycle=t%9.6;
  const shy=ease((cycle-5.2)/.85)-ease((cycle-6.8)/1.1);
  const depth=33-45*(1-ease(t/.65))-35*shy+1.3*Math.sin(t*2.3);
  const lean=.05*Math.sin(1.7*t)+.09*shy;
  const [x,y,angle]={
    left:[depth,39,1.22+lean],right:[88-depth,39,-1.24-lean],
    top:[44,depth,Math.PI-.09-lean],floor:[44,88-depth,.10+lean]
  }[edge];
  return {x,y,angle,scale:.87};
}
function source(p,x,y){
  const c=Math.cos(p.angle),s=Math.sin(p.angle);
  const dx=(x-p.x)/p.scale,dy=(y-p.y)/p.scale;
  return {x:(72+c*dx+s*dy)/150.48,y:(38.72-s*dx+c*dy)/150.48};
}
return {holdMs,touching,dock,inward,pose,source};
})();
if(typeof module!=='undefined')module.exports=miniView;
