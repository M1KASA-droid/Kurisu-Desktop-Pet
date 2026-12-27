const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const doors=t=>key(t,11,0,23,1,52,1,64,0)
const level=t=>key(t,24,1,46,6,49,6,53,5)
run(__dirname,{name:'One Floor Too Far',n:89,shots:[14,31,54,67],
pose(t){let v=key(t,48,0,56,1,64,.7,79,0)
return {lean:-.062*v,nod:.187*v,hair:-.08*v,dip:key(t,48,0,54,50,62,8,75,0),blink:t>52&&t<58,mouth:t>50&&t<61?13:t>=61&&t<76?'pout':0,blush:v*.74}},
front({t,c,group,line,shape,dot,cream,ink,rose,ice,gold,fade}){
let u=key(t,0,0,9,1,69,1,81,0);if(!u)return
fade(u,()=>{
for(let d of [-1,1])group(600,0,0,d,()=>{
let w=494*doors(t)
if(w)group(496-w,0,0,1,()=>{
shape('M0 -33 h'+w+' V1252 H0Z','#696c86',ink,7)
if(w>130)line('M33 437 V743','#acafcc',10)
if(w>281)for(let i=0;i<2;i++)line('M'+(73+49*i)+' 334 l122 -180','#8f93aa',24)})
shape('M490 -58 H577 V1262 H490Z','#37384e',ink,7)
line('M510 -13 V1237','#8588a8',8)
},1)
shape('M23 -149 H1177 V-25 H23Z','#44465b',ink,8)
shape('M482 -137 H718 V-38 H482Z','#161d31')
c.fillStyle=level(t)>5.5?rose:ice;c.font='bold 84px Arial';c.textAlign='center';c.fillText(Math.round(level(t)),588,-59)
group(665,-88,0,1,()=>shape('M-26 21 L0 -19 L26 21Z',level(t)>5.5?rose:ice),t>=47?-1:1)
dot(1193,596,48,ink,cream,5);dot(1193,596,29,t>47?rose:gold)
})
}})
