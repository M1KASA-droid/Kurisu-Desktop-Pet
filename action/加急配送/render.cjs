const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const cart=t=>key(t,0,-1390,25,0,32,0,53,319,68,-124,75,0,100,1390)
const ride=t=>key(t,9,0,19,1,81,1,92,0)
const hop=t=>Math.max(0,1-((t-18)/9)**2,1-((t-81)/10)**2)
const jolt=t=>key(t,34,0,45,-1,53,1,64,-.63,73,0)
run(__dirname,{name:'Express Delivery',n:105,shots:[17,36,53,80],
pose(t){let a=ride(t),h=hop(t),s=jolt(t);return{x:cart(t)*key(t,19,0,26,1,74,1,81,0),zoom:1-.268*a,y:-354*a-96*h,lean:.12*s,nod:-.17*s,hair:-.14*jolt(t-4),step:h*81,feet:.17*h,fly:.14*h,dip:key(t,0,0,26,42,34,0,83,0,91,47,98,0),blink:t>48&&t<55,mouth:s>.42?16:t>=32&&t<44?'smile':0}},
behind({t,group,line,shape,dot,ink,cream,rose,gold,ice}){
let x=cart(t)
group(600+x,1242,0,1,()=>{
for(let i of [-1,1])group(i*256,-73,x*.017,1,()=>{
dot(0,0,73,ink);dot(0,0,48,ice)
line('M-32 0H32M0 -32V32',ink,11)})
line('M-391 -119L-441 -676H-580',ink,44)
line('M-391 -119L-441 -676H-580',ice,29)
line('M-598 -676H-485',ink,48)
shape('M-427 -152H402V-91H-427Z','#477588',ink,9)
shape('M-354 -357H351V-155H-354Z','#dea767',ink,9)
line('M-300 -330H301','#ffda98',12)
line('M-141 -350V-160M148 -350V-160',rose,42)
shape('M-82 -320H91V-189H-82Z',cream,ink,6)
line('M-48 -282H54M-48 -248H4',ink,9)
for(let i of [-1,1])group(240*i,-251,0,1,()=>{
shape('M-21 47V-17H-48L0 -65L48 -17H21V47Z','#744931')
})
})
}})
