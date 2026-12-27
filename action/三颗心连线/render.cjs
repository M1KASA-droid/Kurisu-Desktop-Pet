const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,0,0,15,1,81,1,96,0)
const win=t=>key(t,55,0,62,1,76,1,88,0)
const hop=t=>Math.max(0,1-((t-64)/9)**2)
run(__dirname,{name:'Three Hearts',n:100,shots:[17,37,52,65],
pose(t){let u=up(t),h=hop(t);return{x:-178*u,y:-119*h,lean:.077*u-.13*h,nod:.076*u-.18*win(t),hair:.098*hop(t-4),fly:.13*h,feet:.13*h,step:61*h,dip:28*u-23*h,blink:t>=60&&t<69,mouth:t>=56&&t<80?'smile':t>41&&t<56?13:0,blush:.82*win(t)}},
front({t,c,group,shape,dot,line,ice,ink,gold,rose,cream,star,fade}){
let a=up(t),h=win(t);if(!a)return
group(1003,1238,0,a,()=>{
shape('M-254 0V-398 Q-254 -592 0 -592 Q254 -592 254 -398V0Z','#ab4771',ink,10)
line('M-236 -61H236',gold,14)
shape('M-147 -180H147V-91H-147Z',ink)
if(h)group(0,-149,0,1,()=>{
shape('M-115 0 H115 V124 L93 104 L70 124 L46 104 L23 124 L0 104 L-23 124 L-46 104 L-70 124 L-93 104 L-115 124Z',cream,ink,5)
for(let j=-1;j<=1;j++)star(66*j,54,31,gold)
},h)
for(let i=-3;i<=3;i++)dot(i*61,-458-65*cos(i*.46),18,(i+t)%4?gold:cream,ink,5)
for(let j=0;j<3;j++)group((j-1)*155,-328,0,1,()=>{
shape('M-74 -91H74V91H-74Z',cream,ink,8)
c.save();c.beginPath();c.rect(-69,-86,138,172);c.clip()
let q=key(t,14,0,36+j*10,9)
for(let k=Math.floor(q)-1;k<=Math.ceil(q)+1;k++)group(0,168*(q-k),0,.74,()=>{
if(k===9||(k+j)%3===1)shape('M0 74 C-160 -22 -65 -113 0 -50 C65 -113 160 -22 0 74Z',rose,ink,7)
else if((k+j)%3)star(0,0,73,gold)
else dot(0,0,57,ice,ink,7)
})
c.restore()
})
})
if(h)for(let i=0;i<17;i++){
let f=clamp((t-55-i%5)/23)
if(f>0&&f<1)fade(1-f,()=>group(1003+sin(i*4)*f*310,702-f*(1270+361*cos(3*i))+1420*f*f,i,1,()=>star(0,0,33,i%2?gold:rose)))
}
}})
