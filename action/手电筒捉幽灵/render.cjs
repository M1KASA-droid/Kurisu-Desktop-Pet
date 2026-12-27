const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hold=t=>key(t,0,0,14,1,75,1,88,0)
const aim=t=>key(t,10,0,21,.34,33,-.69,42,.22,54,-.65,69,-.44,80,0)
const ghost=t=>key(t,29,0,35,.8,39,0,46,0,52,1,65,1,74,0)
run(__dirname,{name:'Ghost in the Beam',n:92,shots:[18,34,54,69],
pose(t){let a=hold(t),g=ghost(t);return{x:-176*a,lean:.047*a-.115*g,nod:.12*aim(t),dip:28*a-21*g,step:51*g,hair:-.07*aim(t-4),blink:t>=54&&t<60,mouth:g>.6?15:t>62&&t<77?'smile':0,blush:.41*g}},
hand({t,group,shape,line,dot,ink,cream,ice,gold,rose,fade}){
let a=hold(t),g=ghost(t),q=aim(t);if(!a)return
fade(a,()=>{
let x=149+85*a,y=-104-60*a
let s='M138 -131 Q161 -68 '+x+' '+y
line(s,ink,99);line(s,'#cea17a',85)
group(x,y,q,1,()=>{
shape('M-42 -43 H112 L186 -85V85L112 43H-42Z','#425775',ink,9)
line('M50 -42V42',gold,13);dot(70,-28,12,rose)
dot(187,0,23,gold,ink,6,85)
dot(0,0,41,'#ffdfce',ink,7)
if(t>13&&t<76){
fade(.38,()=>shape('M192 -69L591 -194Q656 0 591 194L192 69Z','#ffe387'))
dot(193,0,15,cream,null,0,63)
}
if(g)group(466,-20+14*sin(t*.38),-q,g,()=>{
shape('M-106 96 V-33 C-106 -188 108 -188 108 -33 V96 Q71 39 35 96 Q0 34 -35 96 Q-71 38 -106 96Z','#e2e1ff','#574770',8)
for(let i of [-1,1]){dot(41*i,-47,12,ink,null,0,22);dot(i*71,-16,19,rose,null,0,8)}
dot(0,4,19,ink,null,0,27)
if(t>57)dot(0,25,13,rose,null,0,26)
})
})
})
}})
