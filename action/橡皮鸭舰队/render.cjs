const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const tide=t=>key(t,0,0,14,1,71,1,90,0)
const duck=t=>key(t,0,0,16,-.104,37,-.042,54,.082,71,.121,86,0)
run(__dirname,{name:'Duck Parade',n:95,shots:[16,38,55,75],
pose(t){let u=tide(t),q=duck(t);return {nod:q,lean:q*.52,hair:-.58*duck(t-5),step:59*u*sin(t*.26),dip:u*(19+12*cos(t*.53)),blink:t>=33&&t<37||t>60&&t<65,mouth:t>35&&t<74?'smile':0}},
front({t,group,line,shape,dot,cream,ice,gold,ink,fade}){
let u=tide(t);if(!u)return
fade(u,()=>{
for(let l=0;l<2;l++){
let d='M-121 1226 '
for(let j=0;j<=32;j++){let x=j*45-120;d+=' L'+x+' '+(1183+30*l+16*sin(t*.28+j*.57+l))}
d+=' Q640 1338 -121 1226Z'
shape(d,l?'#4cb7d29c':'#94e3f99c','#d8faff',5)}
for(let i=0;i<3;i++){
let x=-222+t*24-i*269
group(x,1118+22*i+12*sin(t*.28+x/78),.1*cos(t*.3-i),1-i*.15,()=>{
shape('M-136 -56 Q-58 -28 55 -54 Q164 17 49 61 Q-100 106 -136 -56Z',gold,ink,7)
dot(59,-83,75,gold,ink,6)
dot(81,-102,10,ink);dot(85,-106,3,cream)
shape('M112 -78 Q184 -90 167 -67 Q144 -42 111 -52Z','#ed863a',ink,5)
group(-32,-1,.35*sin(t*.55+i),1,()=>dot(0,0,56,'#ec9c30','#ae642d',5,30))
line('M-95 68 Q-37 81 36 73',cream,8)
})
}
})
}})
