// Fit a circle to recent pointer samples in unscaled character coordinates.
function circleGesture(){
  const points=[];
  let until=0;
  return function observe({x,y,moved,busy,hit},now){
    if(busy || now<until || x<0 || x>1 || y<0 || y>1){points.length=0;return false;}
    if(!moved)return false;
    const last=points.at(-1);
    if(last && now-last.time>300)points.length=0;
    else if(last && Math.hypot(last.x-x,last.y-y)<.008)return false;
    points.push({x,y,time:now,hit});
    while(points.length>68 || now-points[0].time>2150)points.shift();
    let left=x,right=x,top=y,bottom=y,hits=0;
    for(let i=points.length-1;i>=0;i--){
      const p=points[i],n=points.length-i;
      left=Math.min(left,p.x);right=Math.max(right,p.x);
      top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
      hits+=Number(p.hit);
      const w=right-left,h=bottom-top;
      if(n<9 || now-p.time<255 || hits<n*.55 || Math.min(w,h)<.085 ||
        w/h<.52 || w/h>1.92 || Math.hypot(p.x-x,p.y-y)>.26*Math.max(w,h))continue;
      const cx=(left+right)/2,cy=(top+bottom)/2;
      let angle=0,travel=0,prev;
      for(let j=i;j<points.length;j++){
        const dx=(points[j].x-cx)/w,dy=(points[j].y-cy)/h;
        if(Math.hypot(dx,dy)<.23){angle=0;break;}
        const a=Math.atan2(dy,dx);
        if(j>i){
          const d=Math.atan2(Math.sin(a-prev),Math.cos(a-prev));
          if(Math.abs(d)>1.55){angle=0;break;}
          angle+=d;travel+=Math.abs(d);
        }
        prev=a;
      }
      if(Math.abs(angle)>5.69 && Math.abs(angle)>travel*.8){
        points.length=0;until=now+2000;return true;
      }
    }
    return false;
  };
}
if(typeof module!=='undefined')module.exports=circleGesture;
