const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const blender=t=>key(t,0,0,13,1,79,1,94,0)
const whirr=t=>key(t,24,0,32,1,55,1,63,0)
const puree=t=>key(t,29,0,57,1)
run(__dirname,{name:'Strawberry Whirl',n:98,shots:[18,36,51,71],
pose(t){let u=blender(t),s=whirr(t);return{x:-167*u+7*s*sin(t*2.2),lean:.057*u-.107*s,nod:.09*u-.16*s,hair:.077*whirr(t-4)*sin(t*.74),dip:u*23+11*s*cos(t*1.3),blink:t>34&&t<43,mouth:s>.8?14:t>=64&&t<79?'smile':0,blush:.53*puree(t)*u}},
front({t,group,line,shape,dot,ink,cream,ice,gold,rose,fade,c,star}){
let a=blender(t),s=whirr(t),h=puree(t);if(!a)return
group(1011,1232,.024*s*sin(t*2.6),a,()=>{
line("M199 -582Q380 -450 178 -292",ink,42)
line("M199 -582Q380 -450 178 -292",ice,29)
let jar='M-174 -207L-217 -704H217L174 -207Z'
shape(jar,'#a8ebf574',ink,10)
c.save();c.beginPath();c.moveTo(-168,-207);c.lineTo(-211,-699);c.lineTo(211,-699);c.lineTo(168,-207);c.clip()
group(0,-378-87*h,s*.09*sin(t*.87),1,()=>{
shape('M-222 -66Q-122 -93 0 -9Q116 -92 222 -66V340H-222Z',cream)
fade(h,()=>shape('M-222 -66Q-122 -93 0 -9Q116 -92 222 -66V340H-222Z','#fa98ad'))
for(let j=0;j<7&&h<.99;j++){
let q=t*.46*s+j*2.54
group((j%3-1)*108*(1-s)+s*137*sin(q),-93+74*Math.floor(j/3)-s*97*cos(q),q,1.05-1.049*h,()=>{
shape('M0 69Q-128 -48 0 -49Q128 -48 0 69Z','#ea455e',ink,6)
shape('M-49 -38L-10 -63L2 -88L10 -63L57 -38L15 -41L0 -19Z','#65a754',ink,4)
for(let i of [-1,0,1])dot(22*i,-6,5,gold)
})}
for(let j=0;j<11;j++)dot(150*sin(3*j+t*.2),62+74*cos(7*j+t*.32),9,null,cream,4)
})
c.restore()
line('M-169 -640L-144 -415',cream,12)
line('M-212 -710H212',ink,49);line('M-212 -710H212','#e96769',36)
line('M-66 -751H66',ink,41)
shape('M-185 -212H185L229 0H-229Z','#e46b70',ink,10)
dot(0,-103,69,cream,ink,8)
group(0,-103,s*1.86,1,()=>line('M0 0V-43',ink,14))
for(let i of [-1,1])dot(i*137,-89,20,s>.4?gold:ice,ink,5)
})
}})
