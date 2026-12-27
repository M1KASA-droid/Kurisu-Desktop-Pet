const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const board=t=>key(t,0,0,12,1,86,1,98,0)
const reveal=t=>key(t,9,0,15,1,20,1,26,0,64,0,73,1,83,1,90,0)
const swap=t=>key(t,27,0,39,1,41,1,53,2,54,2,64,3)
function loc(t,i){let q=swap(t),k=Math.floor(q),f=q-k,cols=[[-1,0,1],[0,-1,1],[1,-1,0],[1,0,-1]],x=cols[k][i],d=cols[Math.min(k+1,3)][i]-x
return [(x+d*f)*320,d>0?-247*sin(PI*f):0]}
run(__dirname,{name:'Find the Star',n:102,shots:[17,33,48,76],
pose(t){let a=board(t),x=loc(t,0)[0]/320*a;return{x:x*97,lean:x*.04,nod:x*.081,dip:a*(52-35*reveal(t)),hair:-.06*loc(t-3,0)[0]*a/320,blink:t>62&&t<68,mouth:t>=72&&t<=86?'smile':0,blush:.56*reveal(t)}},
front({t,group,dot,shape,line,ink,cream,star,gold,ice,rose,fade}){
let a=board(t),r=reveal(t);if(!a)return
group(600,1142,0,a,()=>{
for(let s of [-1,1])line('M'+s*392+' 30 v64',ink,52)
shape('M-507 0H507V42H-507Z','#b66b54',ink,9)
line('M-501 9H501','#ffc888',9)
let [sx,sy]=loc(t,0)
if(r)group(sx,-63-22*r,0,r,()=>{
let path='M0 -81L23 -28L81 -23L37 18L49 76L0 45L-49 76L-37 18L-81 -23L-23 -28Z'
shape(path,gold,ink,7)
for(let i of [-1,1]){dot(i*17,-3,6,ink,null,0,10);star(i*94,-52+13*sin(t*.32),17,cream)}
line('M-8 11 Q0 19 8 11',ink,4)
})
for(let i of [0,1,2]){
let [x,y]=loc(t,i)
group(x,y-(i===0?207*r:0),0,1,()=>{
shape('M-108 -24 L-71 -200 H71 L108 -24Z',[rose,ice,'#9c88d0'][i],ink,8)
dot(0,-198,71,cream,ink,7,18)
line('M-60 -151 L-78 -65','#ffffffb0',12)
line('M-110 -24H110',ink,40);line('M-110 -24H110',cream,26)
dot(0,-103,32,cream,ink,5);dot(0,-103,14,gold)
})
}
})
}})
