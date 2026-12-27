const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const box=t=>key(t,1,0,13,1,81,1,95,0)
const jam=t=>key(t,20,0,25,1,45,1,49,0)
const shake=t=>10*sin(2*t)*jam(t)
const sheet=t=>key(t,11,0,21,.38,26,.31,36,.47,41,.39,46,.54,51,1)
run(__dirname,{name:'Paper Jam',n:99,shots:[18,36,51,71],
pose(t){let u=box(t),h=Math.max(0,1-((t-53)/8)**2);return{x:-168*u+shake(t),lean:.056*u-.145*h,nod:.084*u-.142*h,dip:31*u-30*h,y:-109*h,feet:.115*h,hair:.112*h,fly:.13*h,blink:t>47&&t<55,mouth:t>=22&&t<46?'pout':t>=47&&t<58?15:t>=62&&t<78?'smile':0,blush:.64*key(t,56,0,67,1,79,.6,88,0)}},
front({t,group,line,shape,dot,cream,ink,ice,gold,rose,star,fade,c}){
let u=box(t),j=jam(t),f=sheet(t);if(!u)return
group(1010+shake(t),1237,0,u,()=>{
shape('M-256 0V-305L-194 -396H194L256 -305V0Z','#879fb9',ink,10)
shape('M-255 -302H255V-110H-255Z','#cce1ed',ink,8)
shape('M-149 -50H149L112 -130H-112Z','#405572',ink,8)
dot(172,-211,29,j?rose:'#66ce92',ink,7)
for(let i=0;i<3;i++)line('M'+(-181+i*39)+' -242v60',ink,11)
line('M-160 -352 H160',ink,30)
if(f>0){
let v=key(t,49,0,56,1,65,0,69,.16,73,0)
c.save();c.beginPath();c.rect(-800,-1800,1600,1451);c.clip()
group(-10*v,-356-368*f-174*v,.09*j*sin(t*1.6)-.12*v,1,()=>{
shape('M-143 0H143V374H-143Z',cream,ink,8)
line('M-95 292H95M-95 326H45','#7aa5c1',13)
dot(0,154,109,'#963932',ink,6)
dot(0,178,88,'#ffe3d7',ink,5,78)
shape('M-93 148Q-56 48 76 106L-4 176L-28 119Z','#963932',ink,5)
for(let s of [-1,1]){dot(s*43,181,10,ink,null,0,16);dot(s*58,205,14,rose,null,0,7)}
line('M-15 216Q0 230 15 216',ink,6)
})
c.restore()
}
fade(j,()=>{line('M26 -257V-209',rose,17);dot(26,-180,10,rose)})
})
}})
