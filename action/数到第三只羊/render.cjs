const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const yard=t=>key(t,0,0,10,1,87,1,100,0)
const sleep=t=>key(t,35,0,47,.51,56,.17,71,1,85,1,99,0)
run(__dirname,{name:'Counting Sheep',n:104,shots:[20,44,69,82],
pose(t){let u=yard(t),s=sleep(t);return{x:-196*u,lean:.068*u-.115*s,nod:.092*u*sin(t*.285)+.113*s,dip:23*u+43*s,hair:-.046*sleep(t-4),blink:t>37&&t<47||t>=64&&t<=88,mouth:s>.74?8:0,blush:s*.54}},
behind({t,group,shape,dot,line,ink,cream,ice,rose,gold,fade}){
let a=yard(t);if(!a)return
group(938,1239,0,a,()=>{
for(let i of [-1,1])line('M-173 '+(-145+i*56)+'H173','#97643d',36)
for(let i of [-1,0,1])group(i*143,0,0,1,()=>shape('M-32 0V-251L0 -284L32 -251V0Z','#e1b07a',ink,7))
})
for(let j=0;j<3;j++){
let f=(t-4-j*23)/34;if(f<=0||f>=1)continue
let h=4*f*(1-f)
fade(sin(PI*f)**.44,()=>group(1418-965*f,1129-526*h,.5*f-.33,.89,()=>{
for(let i of [-1,1])group(65*i,36,-i*.57*h,1,()=>line('M0 0V79',ink,28))
for(let k=0;k<10;k++)dot(100*cos(k*PI/5),54*sin(k*PI/5),51,cream,ink,6)
dot(0,0,121,cream,null,0,82)
dot(-112,-12,67,'#805c58',ink,6,69)
dot(-68,-66,41,'#a57865',ink,6,19)
dot(-133,-21,10,ink)
dot(-117,8,15,'#fab299',null,0,9)
dot(134,-16,33,cream,ink,6)
for(let z=0;z<=j;z++)dot(27+46*z-j*23,-3,16,[gold,ice,rose][j],ink,4)
}))
}
for(let j=0;j<3;j++){
let f=(t-61-j*7)/22;if(f<=0||f>=1)continue
fade(sin(f*PI),()=>group(757+176*f,289-344*f,.09,.6+f,()=>line('M-31 -29H31L-31 29H31',ice,16)))}
}})
