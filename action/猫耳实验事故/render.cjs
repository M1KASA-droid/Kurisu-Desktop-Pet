const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const grow=t=>key(t,4,0,12,1.13,17,1,60,1,69,0)
run(__dirname,{name:'Feline Side Effect',n:83,shots:[13,31,46,58],
pose(t){let f=grow(t);return {dip:52*f,nod:f*.09*sin(t*.16),lean:-.036*f,hair:.064*f,blink:t>5&&t<13||t>33&&t<37||t>61&&t<68,blush:key(t,16,0,29,1,62,.93,77,0),mouth:t>18&&t<64?'pout':0}},
behind({t,group,line,cream}){
 let s=grow(t);if(!s)return
 group(684,989,-.27+.22*sin(t*.23),s,()=>{
 let path='M0 0 C375 165 459 -24 445 -192 Q438 -293 368 -250'
 line(path,'#251b29',73);line(path,'#754140',59);line('M444 -209 Q430 -286 368 -250',cream,60)})
},
expression({t,group,shape,ink,line,star,rose,cream,fade}){
 for(let i of [-1,1]){
 let u=grow(t-(i+1)*1.5);if(u<=0)continue
 let r=key(t-i*3,20,0,23,.39,27,0,30,.29,34,0,44,0,47,.31,51,0)
 group(612+i*206,120,i*(.29+r),i*u,()=>{
 shape('M-102 -5 Q-66 -112 35 -179 Q103 -132 96 40 Q10 -14 -102 -5Z','#753933',ink,8)
 shape('M-58 -31 L29 -144 Q65 -91 64 1Z','#f4998f')
 shape('M-42 -15 L-10 -72 L-5 -53 L40 -93 L28 -56 L56 -66 L46 -5Z','#ffe2cb')
 },u)
 fade(u,()=>{for(let j=-1;j<=1;j++)group(602+176*i,501-16*i,j*.23,i,()=>line('M-3 0 L60 -2','#6a322e',4),1)})
 }
},
front({t,star,rose,gold}){for(let i=0;i<9;i++){let f=clamp((t-6-i%3)/16);star(600+cos(i*.698)*(310+211*f),290+sin(i*.698)*(158+210*f),44*sin(f*PI),i%2?rose:gold,i)}}})
