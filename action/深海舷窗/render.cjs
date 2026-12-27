const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const dive=t=>key(t,0,0,18,1,76,1,94,0)
const swim=t=>key(t,0,0,16,-1,48,.8,57,1,75,-.45,92,0)
function windowFrame({t,group,fade},draw){let u=dive(t);if(u)fade(u,()=>group(600,600+70*sin(t*.09),.04*sin(t*.12),1+620*(1-u)/530,draw))}
run(__dirname,{name:'Below the Waves',n:98,shots:[21,38,55,71],
pose(t){let u=dive(t),s=swim(t);return{x:49*s,y:230*u,nod:.1*s,lean:.045*s,hair:-.1*s,blink:t>=49&&t<54,mouth:t>29&&t<47?11:t>53&&t<74?'smile':0,blush:.41*u}},
behind(e){let {dot,ice,t,line}=e
windowFrame(e,()=>{dot(0,0,524,'#153856')
for(let i=0;i<14;i++){
let a=i*2.4,r=435-20*sin(t*.12+i)
dot(r*cos(a),r*sin(a),6+i%5*3,null,ice,4)}
})},
clip({t,c}){let u=dive(t);c.beginPath();c.arc(600,600+70*sin(t*.09),530+620*(1-u),0,2*PI);c.clip()},
front(e){let {t,group,line,shape,dot,ink,cream,ice,gold,rose,fade}=e
windowFrame(e,()=>{
dot(0,0,527,null,ink,95)
dot(0,0,527,null,'#598397',77)
dot(0,0,552,null,'#9ed1cb',10)
for(let i=0;i<16;i++)group(0,0,i*PI/8,1,()=>{dot(0,-522,17,gold,ink,6);line('M-6 -528L6 -516',ink,5)})
line('M-419 -154Q-379 -285 -256 -359 M-211 -385L-169 -405',ice,14)
})
let f=clamp((t-8)/74)
group(-370+1940*f,852+74*cos(f*PI*4),.11*sin(t*.23),1,()=>{
shape('M-98 0 L-190 -69 Q-166 0 -190 68Z','#fc7d66',ink,8)
dot(0,0,126,'#fb9361',ink,8,82)
for(let x of [-59,8])line('M'+x+' -61 q-25 61 0 122',cream,25)
dot(70,-13,20,ink);dot(77,-18,7,cream)
line('M86 22 q12 13 27 1',ink,5)
group(-28,12,.5*sin(t*.3),1,()=>shape('M0 0 Q-80 -25 -63 34 Q-54 59 0 0',gold,ink,5))
fade(dive(t),()=>{for(let j=0;j<3;j++)dot(142+j*31,-41-j*49+12*sin(t*.18+j),10+j*4,null,ice,5)})
})
}})
