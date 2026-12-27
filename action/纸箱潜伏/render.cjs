const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const box=t=>key(t,0,0,12,1,79,1,91,0)
const hide=t=>key(t,13,0,26,1,38,.98,47,.143,57,.148,62,.94,74,0)
run(__dirname,{name:'Cardboard Camouflage',n:99,shots:[13,30,49,70],
pose(t){let f=hide(t);return {zoom:1-.15*f,y:662*f,nod:.112*f*sin(t*.27),blink:t>=20&&t<25||t>=57&&t<63,mouth:t>46&&t<57?'pout':0}},
clip({t,c}){if(hide(t)){c.beginPath();c.rect(-160,-350,1600,1500);c.clip()}},
front({t,p,c,group,shape,line,ink,cream,dot,gold}){
let u=box(t);if(!u)return
c.translate(600,1246);c.scale(1/p.zoom,1/p.zoom)
group(0,0,0,u,()=>{
shape('M-417 -538 H416 V0 H-417Z','#c18c5b',ink,10)
shape('M-380 -492 H382 V-29 H-380Z','#d8a56f')
shape('M-55 -535 H55 V-296 L29 -311 L1 -294 L-26 -314 L-55 -300Z','#f0d197')
for(let d of [-1,1])group(d*418,-535,d*(.42+.82*hide(t)),d,()=>{
shape('M0 0 L173 -10 L164 70 L0 47Z','#e1b678',ink,8)
},1)
group(-267,-120,-.1,1,()=>{
shape('M-83 -58 H92 V57 H-83Z',cream)
for(let j=0;j<12;j++)line('M'+(-64+12*j)+' -30 v60',ink,j%3===0?9:4)})
line('M241 -73 V-193 M204 -156 L241 -193 L277 -156 M317 -73 V-193 M281 -156 L317 -193 L352 -156','#764c37',13)
})
}})
