const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const a=t=>key(t,1,0,14,1,79,1,95,0)
const write=t=>key(t,21,0,30,1,55,1,61,0)
const mark=t=>key(t,31,0,39,1)
run(__dirname,{name:'One Missing Stroke',n:98,shots:[16,33,45,68],
pose(t){let u=a(t),w=write(t);return{x:-224*u+89*w,lean:.116*w,nod:u*.085-.14*w,hair:-.093*write(t-3),dip:(u-w)*20,blink:t>52&&t<58,mouth:t>61&&t<80?'smile':t>13&&t<25?'pout':0,blush:.43*mark(t)*u}},
front({t,group,line,shape,dot,ink,cream,gold,ice,rose,p,star,fade}){
let u=a(t),w=write(t),m=mark(t);if(!u)return
group(1004,841,0,u,()=>{
for(let i of [-1,1]){let l='M'+(182*i)+' 130 l'+(45*i)+' 260';line(l,ink,47);line(l,'#c18a5c',31)}
shape('M-288 -241H288V200H-288Z','#c68653',ink,9)
shape('M-261 -214H261V167H-261Z','#255555',ink,6)
line('M-205 -60l31 -28v116 M-201 28H-148 M-111 -30H-46 M-8 -60l31 -28v116 M-3 28H49 M85 -48h53M85 -11h53M174 -68C220 -135 279 -50 177 27H239',cream,15)
if(m)line('M-79 -69V'+(-69+80*m),gold,17)
line('M71 150h61',cream,16);line('M174 150h50',rose,17)
if(t>41&&t<79)group(103,85,0,key(t,41,.001,48,1.2,53,1),()=>line('M-31 1L-9 24L39 -27','#8ef9a1',15))
})
if(t<12||t>64)return
fade(key(t,12,0,20,1,59,1,64,0),()=>{
let x=533+333*w,y=851+(-27+80*m)*w
let arm='M'+(p.x+754)+' 813 Q'+(p.x+773)+' 923 '+x+' '+y
line(arm,ink,93);line(arm,'#d3a681',79)
line('M'+(x-53)+' '+(y-12)+' l26 48',cream,14)
group(x,y,0,1,()=>{line('M0 0L58 -52',ink,24);line('M0 0L58 -52',gold,17);dot(0,0,36,'#ffdeca',ink,6)})
})
}})
