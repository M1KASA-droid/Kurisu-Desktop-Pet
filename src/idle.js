// Both the APNG export and the desktop renderer sample the same seven breaths.
const idleMotion = (() => {
function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function curve(t,...keys){for(let i=2;i<keys.length;i+=2)if(t<=keys[i])return keys[i-1]+(keys[i+1]-keys[i-1])*smooth((t-keys[i-2])/(keys[i]-keys[i-2]));return keys.at(-1)}

// Pose keys use the original 24 Hz clock. Sample them at fractional times.
const fps=36,period=605,n=Math.round(period*fps/24)
const breaths=[0,85,177,255,348,435,519,period]
const depths=[.94,1,.86,1.04,.92,.98,.95]
const blinks=[[45,1],[136,1.12],[210,.95],[308,1.18],[387,1],[480,.98],[557,1.08]]
function eyelids(frame){
 const t=(frame%n)*period/n
 let blink=0
 for(const [at,duration] of blinks)blink=Math.max(blink,curve((t-at)/duration,0,0,1.6,1,2.7,1,5.8,0))
 return blink
}
function breath(t){
 t=(t+period)%period
 const i=breaths.findIndex(end=>end>t)-1
 const u=(t-breaths[i])/(breaths[i+1]-breaths[i])
 return depths[i]*curve(u,0,0,.56,1,1,0)
}
// Settle over one foot, ease through centre, then load the other foot.
// Vary the holds independently of the breath so the pose doesn't rock on a beat.
function balance(t){
 return curve((t+period)%period,0,0,48,.88,78,.83,147,-.72,182,-.68,
              244,.32,287,.27,347,-.94,382,-.9,463,.81,502,.76,564,-.24,period,0)
}
// Rejoin on a gentle exhale, away from eyelid closures. Vary the breath each time.
function entryFrame(cycle){
 return (breaths[cycle%depths.length]+6)*n/period
}
// Iris contours at five-pixel intervals down each sloping upper eyelid.
const irisEdges=[
 [[462,462,463,464,465,467,469,472,474,478,482,485,491,497,513],
  [530,532,536,539,541,542,543,544,544,544,544,543,541,538,516]],
 [[680,680,680,681,681,682,683,685,687,690,693,696,701,706,718],
  [761,762,763,764,764,764,764,763,762,761,760,758,755,751,738]]
]
function irisMask(edges,x,h){
 const f=Math.min(13.999,Math.max(0,h/5)),i=Math.floor(f),w=f-i
 const l=edges[0],r=edges[1]
 return smooth((Math.min(x-l[i]*(1-w)-l[i+1]*w,r[i]*(1-w)+r[i+1]*w-x)+3)/2.5)
}
function render(frame,S,pix,p=new Uint8ClampedArray(S*S*4),gain=1,pose){
 const fabric=pose?.fabric
 const t=(frame%n)*period/n
 const W=1254
 p.fill(0)
 const blink=Math.max(eyelids(frame),pose?.close||0),chest=breath(t),head=breath(t-3),tips=breath(t-8)
 // Both eyes sit closer to the right rim in the original drawing.
 const gazeX=(pose?.lookX||0)*(pose?.lookX>0?6.5:11)*(1-blink)
 const gazeY=(pose?.lookY||0)*5*(1-blink)
 const blushAmount=pose?.pat||0
 const belly=breath(t-2)
 // Move the torso and pelvis around the same centre, with a small lean at the ribs.
 const shift=balance(t-1),hipX=10*shift,hipY=1.2*shift*shift+3*belly
 const kneeX=5.8*balance(t-2)
 const shoulderX=hipX-1.4*shift
 const neckY=hipY+15*head+blink*.75+(pose?.dip||0)
 const phase=2*Math.PI*t/period
 // One slowly changing breeze drives the roots, fringe and free ends.
 const breeze=.86+.14*Math.cos(2*phase)
 const wind=5*phase+.19*Math.sin(phase*2)
 const wave=lag=>breeze*(Math.sin(wind-lag)+.12*Math.sin(8*phase-1.4*lag))
 const fringe=7*wave(.55),nearLeft=8*wave(.94),nearRight=8*wave(1.12)
 const trailing=8.6*balance(t-9)
 const nod=-.004*balance(t-7)+.006*(head-.5)+(pose?.tilt||0)
 const co=Math.cos(nod),si=Math.sin(nod)
 for(let j=0;j<S;j++){
 const y=(j+.5)*W/S
 // Keep the belt and shorts together. The knees follow the pelvis a few
 // frames later, with a soft transition into the planted boots.
 const neck=smooth((y-580)/74),rib=1-smooth((y-615)/235)
 const leg=Math.max(0,Math.min(1,(1123-y)/175))
 const knee=4*leg*(1-leg)
 const spine=smooth((y-600)/250)
 const dy=(1-neck)*neckY+neck*(hipY*leg+rib*16*chest)
 const expand=neck*(1-smooth((y-724)/110))*(.016*(1-chest)+.007*(1-belly)*spine)
 const sway=shoulderX*(1-spine)+hipX*spine*leg+knee*(kneeX-.5*hipX)
 const tilt=shift*(.003-.008*spine)*leg
 // Bend progressively below the ears. Keep the tips on the same arc as
 // their neighbours, even below the coat, instead of reversing the bend.
 const length=Math.max(0,Math.min(1,(y-500)/560))
 const flex=length*length*(1.65-.65*length)
 const lag=.7+.68*length
 const left=wave(lag),right=wave(lag+.24)
 const outerX=trailing-sway
 const leftX=flex*(outerX+49*left),rightX=flex*(outerX+49*right)
 const fall=flex*(10*tips-dy)
 const leftY=fall-3*flex*left*left,rightY=fall-3*flex*right*right
 // Widen the moving region gradually below the sleeves. Blend about a
 // common pivot so the inner ends never pull against the outer ends.
 const inner=190-80*smooth((y-755)/315)
 const spread=187
 const localY=y-602-neckY
 for(let i=Math.floor(S*.1);i<Math.ceil(S*.89);i++){
 const x=(i+.5)*W/S,dx=x-600
 const span=Math.abs(dx-sway)
 const lock=y>500 ? smooth((span-inner)/spread)*(1-smooth((y-1075)/65)):0
 const localX=dx-shoulderX
 const rx=(1-neck)*((co-1)*localX+si*localY)
 const ry=(1-neck)*((co-1)*localY-si*localX)
 let u=x+rx-sway-dx*expand
 let v=y+ry-dy-neck*tilt*dx
 if(lock){
   const move=dx<0?leftX:rightX
   // A small rotation of the tips follows the direction of travel.
   u-=lock*(move-dx*expand)
   v-=lock*((dx<0?leftY:rightY)-neck*tilt*dx-(dx-Math.sign(dx)*270)*move/700)
 }
 // Feather the fringe and front locks in source space, clear of the eyes.
 if(v>190 && v<544){
   const f=smooth((v-190)/308)
   const width=110-69*smooth((v-295)/145)
   const mask=f*(1-smooth((v-500)/44))*smooth((width-Math.abs(u-602))/(width*.84))
   u-=fringe*mask
 }else if(v>544 && v<824){
   const f=smooth((v-544)/210)
   if(u<520){
     const mask=smooth((67-Math.abs(u-425-15*f))/60)*smooth((493-u)/45)
     u-=nearLeft*f*(1-smooth((v-660)/88))*mask
   }else if(u>680){
     const mask=smooth((54-Math.abs(u-810+.36*(v-520)))/46)*smooth((u-685)/38)
     u-=nearRight*f*(1-smooth((v-746)/78))*mask
   }
 }else if(v>=940 && v<1080 && span<14){
   // The short lock visible between the legs has room for vertical motion only.
   v-=3*wave(1.55)*smooth((14-span)/11)*smooth((v-950)/60)*(1-smooth((v-1040)/40))
 }
 // Ease spatial displacement from the rest pose, not two offset silhouettes.
 if(gain<1){
   u=x+(u-x)*gain
   v=y+(v-y)*gain
 }
 let a=Math.floor(u-.5),b=Math.floor(v-.5)
 if(a<0||a>=W-1||b<0||b>=W-1)continue
 // Sample both outfits in the same body coordinates during the moving reveal.
 let pixels=pix
 if(fabric && u>402 && u<820 && v>585 && v<1058){
   const hem=fabric.sweep-.09*(u-610)
   if(v<hem) pixels=fabric.coat
 }
 const k=4*(a+b*W),o=4*(i+j*S),l=k+4*W,fx=u-.5-a,fy=v-.5-b
 const A=(1-fx)*(1-fy)*pix[k+3],B=fx*(1-fy)*pix[k+7],C=(1-fx)*fy*pix[l+3],D=fx*fy*pix[l+7]
 const alpha=A+B+C+D
 if(alpha<1)continue
 for(let c=0;c<3;c++)p[o+c]=Math.round((pixels[k+c]*A+pixels[k+4+c]*B+pixels[l+c]*C+pixels[l+4+c]*D)/alpha)
 p[o+3]=Math.round(alpha)
 if((gazeX || gazeY) && v>399 && v<518 && u>434 && u<771){
   const left=u<600, slope=left?-.086:-.20
   const h=v-(left?451+(u-420)*slope:427+(u-650)*slope)
   // Clip a translated iris to the opening. Never warp the outline itself.
   const lo=left?438+.48*h:662+.35*h
   const hi=left?Math.min(554,531+1.12*h):772-.055*h
   const mask=smooth(Math.min(h+(left?0:2),70-h,u-lo,hi-u)/1.6)
   if(mask>0){
     const sx=u-gazeX
     const sh=Math.max(Math.min(3,h+Math.abs(gazeX)),h-gazeY*smooth((h-4)/13)*smooth((66-h)/17))
     const sy=v-gazeX*slope+sh-h
     // Fill newly exposed whites instead of dragging a lash or hair into them.
     const edges=irisEdges[left?0:1]
     const valid=irisMask(edges,sx,sh)
     const old=irisMask(edges,u,h)
     const shade=1-smooth((h-(left?19:16))/3)
     const ex=Math.floor(sx-.5),ey=Math.floor(sy-.5)
     const px=sx-.5-ex,py=sy-.5-ey
     const offset=4*(ex+ey*W)
     for(let c=0;c<3;c++){
       const m=offset+c,n=m+4*W
       const iris=(1-py)*((1-px)*pix[m]+px*pix[m+4])+py*((1-px)*pix[n]+px*pix[n+4])
       const white=c===0?255-42*shade:c===1?246-46*shade:244-36*shade
       p[o+c]+=mask*(valid*(iris-p[o+c])+Math.max(0,old-valid)*(white-p[o+c]))
     }
   }
 }
 if(blushAmount>.01 && v>430 && v<580 && u>391 && u<803){
   const left=u<600
   const tint=blushAmount*.55*smooth(1-((u-(left?465:742))/62)**2-((v-(left?536:501))/34)**2)
   p[o]+=(255-p[o])*tint;p[o+1]*=1-.67*tint;p[o+2]*=1-.48*tint
 }
 if(blink && v>375&&v<520&&u>390&&u<807){
 const left=u<600,d=left?(u-477)/68:(u-711)/74
 const top=left?435-6*d+3*d*d:399-14*d+2*d*d
 const bottom=left?529-2*d-14*d*d:490-11*d-14*d*d
 const line=top+7+blink*(55-12*d*d)
 const edge=left?Math.max(418+(v-441)*.45-u,u-551,435+(u-530)*1.2-v):Math.max(638-u,u-782+(v-400)*.14,416-(u-644)*.92-v)
 const mask=Math.min(v-top+9,bottom-v,-edge,line+6-v+blink**6*40)
 if(mask>0){
 const m=smooth(mask/5)*(p[o]<180&&p[o]-p[o+1]>42&&v<top+7?0:1),blush=smooth((v-top-28)/68)
 for(let c=0;c<3;c++)p[o+c]=Math.round(p[o+c]*(1-m)+m*[255,232-18*blush,222-14*blush][c])
 }
 if(Math.abs(d)<.94){
 let m=smooth((.94-Math.abs(d))/.18)*smooth((7-Math.abs(v-line))/2)
 for(let c=0;c<3;c++)p[o+c]=Math.round(p[o+c]*(1-m)+m*[48,22,22][c])
 }
 }
 }
 }
 return p
}

return {render, fps, n, eyelids, entryFrame}
})()
if (typeof module !== 'undefined') module.exports = idleMotion
