const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hatch=t=>key(t,0,0,11,1,73,1,87,0)
const crack=t=>key(t,30,0,38,1.13,43,1,69,1,79,0)
run(__dirname,{name:'First Peep',n:94,shots:[16,31,39,61],
pose(t){let q=key(t,0,0,16,-.13,31,-.14,38,.05,51,-.09,68,-.113,82,0);return {lean:q*.46,nod:q,hair:-q*.43,dip:key(t,0,0,27,44,36,0,54,36,74,0),blink:t>=35&&t<40||t>=62&&t<67,mouth:t>34&&t<46?15:t>=48&&t<78?'smile':0,blush:.77*crack(t)}},
front({t,group,shape,dot,ink,cream,gold,rose,star,line}){
let s=hatch(t),f=crack(t);if(!s)return
group(116,1242,(1-f)*.13*sin(.65*t),s,()=>{
dot(0,0,151,'#37202a55',null,0,16)
group(0,-122-71*f,.09*sin(.26*t),f,()=>{
for(let i of [-1,1])group(i*73,24,i*.47*sin(t*.71),1,()=>dot(0,0,53,gold,ink,6,25))
dot(0,0,95,'#ffdf71',ink,8,106)
for(let i of [-1,1]){dot(i*41,-15,10,ink,null,0,14);dot(i*58,12,12,'#ff9873',null,0,7)}
shape('M-20 4 L0 -9 L20 4 L0 19Z','#ed8338',ink,4)
})
shape('M-139 -152 L-99 -111 L-52 -156 L-9 -108 L44 -149 L90 -108 L139 -152 Q139 0 0 0 Q-139 0 -139 -152Z',cream,ink,7)
for(let i of [-1,0,1])dot(i*71,-55-16*Math.abs(i),13,'#eab48a')
group(0,-156-120*f,-.15*f,1,()=>{
shape('M-139 4 Q-111 -186 0 -190 Q111 -186 139 4 L90 48 L44 7 L-9 48 L-52 0 L-99 45Z',cream,ink,7)
dot(29,-103,21,'#efc19d');dot(-65,-56,15,'#efc19d')
},1-.58*f)
})
for(let j=0;j<5;j++)star(118+181*cos(j*.785),912-165*sin(j*.785),key(t-j,31,0,37,34,46,0),gold,j)
}})
