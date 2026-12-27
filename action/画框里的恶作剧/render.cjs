const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const frame=t=>key(t,0,0,15,1,82,1,96,0)
const peer=t=>key(t,19,0,32,1,39,.9,51,-1,60,-1,72,0)
function trim({t,group},fn){let a=frame(t);if(a)group(600,592,.052*peer(t),a,fn)}
run(__dirname,{name:'Portrait Prank',n:100,shots:[17,32,56,74],
pose(t){let a=frame(t),s=peer(t);return{x:235*s,lean:.106*s,nod:.149*s,hair:-.074*peer(t-3),dip:32*a,blink:t>42&&t<48||t>69&&t<75,mouth:t>24&&t<67?'smile':0,blush:.6*Math.abs(s)}},
behind(e){let {shape,line,ink,cream,gold,dot}=e
trim(e,()=>{
shape('M-433 -540H433V538H-433Z','#497680',ink,10)
dot(-202,-273,117,'#ffe3a5')
shape('M-415 182L-184 -65L-72 56L136 -174L421 179V507H-415Z','#829c97')
shape('M-419 205Q-271 25 15 187Q281 325 420 90V517H-418Z','#426c68')
for(let i of [-1,1]){line('M'+i*417+' -562V552','#a16539',95);line('M'+i*417+' -562V552',gold,63)}
})
},
clip({t,c}){let a=frame(t);c.beginPath();c.rect(-140,-179,1481,1485-158*a);c.clip()},
front(e){
let {t,group,line,shape,ink,gold,cream,dot,star,fade}=e
let a=frame(t),s=peer(t)
if(!a)return
trim(e,()=>{
for(let j of [-1,1])group(0,0,0,j,()=>{

group(0,0,0,1,()=>{
line('M-449 548H449',ink,96);line('M-449 548H449',gold,81)
line('M-380 526H380','#ffefa9',11)
for(let i of [-1,1]){dot(i*420,547,54,'#b87643',ink,7);star(i*420,547,41,cream)}
},j)
},1)
shape('M-128 511H128V587H-128Z','#845035',ink,6)
for(let i of [-1,0,1])star(i*71,548,26,gold)
})
}})
