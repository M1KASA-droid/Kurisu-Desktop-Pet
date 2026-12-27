const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const tray=t=>key(t,0,0,15,1,77,1,94,0)
const pick=t=>key(t,10,0,22,1,54,1,65,0)
const drop=t=>key(t,21,0,31,.55,37,.33,51,1)
run(__dirname,{name:'The Missing Piece',n:98,shots:[17,31,54,69],
pose(t){let u=tray(t),w=pick(t);return{x:-135*u+71*w,lean:.071*w,nod:.13*u-.13*drop(t)*u,dip:31*w,hair:-.06*pick(t-5),blink:t>51&&t<56,mouth:t>56&&t<78?'smile':t>31&&t<40?'pout':0,blush:.53*drop(t)*u}},
front({t,p,group,line,shape,dot,star,ink,ice,cream,rose,gold,fade}){
let a=tray(t),s=drop(t),w=pick(t);if(!a)return
let path='M-113 -113H113V-37C11 -88 11 88 113 37V113H37C88 11 -88 11 -37 113H-113Z'
group(981,1237,0,a,()=>{
shape('M-256 -526H256V0H-256Z','#614254',ink,9)
shape('M-226 -489H226V-37H-226Z','#9ad4d2',cream,8)
line('M0 -267H78C31 -361 201 -361 150 -267H226 M0 -267V-188C93 -240 93 -69 0 -119V-37',ink,7)
group(-113,-376,0,1,()=>shape(path,'#654557',ink,8))
star(124,-399,57,cream);star(-142,-123,41,gold)
star(135,-132,53,rose)
})
let x=916-48*s,y=660+201*s
if(t<51)fade(w,()=>group(x,y,-.31*(1-s)+.4*sin(PI*s),1,()=>{
shape(path,'#ffbc62',ink,8);dot(-46,-45,33,cream)
}))
else group(981-113*a,1237-376*a,0,a,()=>{
shape(path,'#ffbc62',ink,8);dot(-46,-45,33,cream)
})
fade(w,()=>{
let X=699+(x-768)*w,Y=854+(y-838)*w
let arm='M'+(752+p.x)+' 803 Q'+(778+p.x)+' 902 '+X+' '+Y
line(arm,ink,99);line(arm,'#cb9f77',87);dot(X,Y,39,'#ffdfcc',ink,7,37)
})
let h=key(t,54,0,61,1,72,1,81,0)
if(h)for(let j=0;j<5;j++)star(960+302*cos(j*PI/4),846-196*sin(j*PI/4),h*(28+12*sin(t*.3+j)),gold)
}})
