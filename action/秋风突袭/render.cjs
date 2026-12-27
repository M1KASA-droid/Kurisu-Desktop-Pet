const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const wind=t=>key(t,1,0,13,.48,20,.23,32,1,39,.74,49,.94,63,-.12,72,.05,79,0)
run(__dirname,{name:'Autumn Gust',n:86,shots:[13,30,43,58],
pose(t){let f=wind(t);return {lean:-.092*f,nod:-.065*f,hair:-.32*wind(t-4),fly:.12*wind(t-4),dip:55*f,blink:f>.48||t===14,mouth:f>.45?'pout':0}},
front({t,group,shape,line,gold,fade,cream}){
 for(let i=0;i<17;i++){
 let f=clamp((t-i*3)/24),y=71+(i*191)%1030
 if(f===0||f===1)continue
 group(-86+f*1387,y+98*sin(6*f+i*2),f*9+i,.69+sin(i)*.28,()=>{
 shape('M-80 0 Q-14 -81 63 -7 Q38 63 -80 0',i%3===0?'#be5334':i%3===1?gold:'#eb8331','#773920',5)
 line('M-47 -4 Q15 9 89 -12','#824324',5)
 },cos(f*9+i))
 }
 for(let i=0;i<6;i++){
 let f=clamp((t-i*7)/22)
 if(f>0&&f<1)fade(.72*sin(PI*f),()=>group(-330+f*1850,160+(i*351)%960,-.1,1,()=>{
 line('M-284 41 Q-92 -12 156 24 C278 33 261 -75 191 -46 Q167 -31 202 -18',cream,7)
 line('M-73 45 Q-15 32 95 41',cream,5)}))
 }
}})
