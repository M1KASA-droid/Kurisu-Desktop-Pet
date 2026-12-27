const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hold=t=>key(t,0,0,16,1,65,1,81,0)
const gust=t=>key(t,17,0,25,1,39,1,48,0)
run(__dirname,{name:'Pinwheel',n:90,shots:[15,31,49,60],
pose(t){let u=hold(t),f=gust(t);return {arm:{u,x:136+112*u,y:-97-121*u},lean:.077*f,nod:.07*u,hair:-.099*gust(t-4),dip:24*f,blink:t>=27&&t<=35,mouth:f>.6?10:t>46&&t<68?'smile':0,blush:u*.45}},
hand({p,t,group,shape,line,ink,dot,gold,cream,ice,rose}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(2*u),()=>{
shape('M-116 44 Q-105 0 -38 -15 L16 17 Q-67 128 -111 88Z','#d2a47b',ink,6)
line('M-16 38 L180 -244',ink,22);line('M-16 38 L180 -244','#c9955f',12)
group(180,-244,key(t,12,0,25,.72,43,11,67,16),1,()=>{
for(let j=0;j<4;j++)group(0,0,j*PI/2,1,()=>{
shape('M0 0 L-114 -109 H15 Q60 -83 0 0Z',[ice,rose,gold,'#90d486'][j],ink,5)
shape('M0 0 Q-51 -39 15 -109 Q65 -79 0 0Z','#fffdeea1',ink,4)})
dot(0,0,20,cream,ink,6);dot(0,0,9,gold)})
shape('M-40 15 Q-56 -24 -38 -45 Q-30 -60 -10 -46 Q46 -59 44 -27 Q58 -9 29 15Z','#ffe1ce',ink,6)
line('M14 -26 L41 -28 M13 -12 L38 -11','#b5715f',4)
shape('M-48 9 Q0 0 42 15 L39 43 Q0 24 -49 37Z',cream,ink,6)
})
},
front({t,line,fade,group,cream}){for(let j=0;j<3;j++){let f=clamp((t-21-j*4)/12);fade(sin(f*PI),()=>group(728+f*148,590+j*25,0,1,()=>line('M0 0 q42 -24 95 -9',cream,7)))}}})
