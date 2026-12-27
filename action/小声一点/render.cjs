const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hush=t=>key(t,3,0,16,1.03,20,1,51,1,65,0)
run(__dirname,{name:'Quiet, Please',n:74,shots:[5,17,32,53],
pose(t){
 const u=hush(t),x=125-73*u,y=-86-187*u
 return {arm:{u,x,y},lean:-.025*u,nod:.095*u,hair:-.05*hush(t-4),dip:13*u,blink:t>18&&t<41,blush:.34*u,mouth:u>.8?8:0}
},
hand({t,p,group,shape,line,ink,cream,fade}){
 let {x,y,u}=p.arm
 if(u<=0)return
 fade(smooth(4*u),()=>group(x,y,-.25+.12*u,smooth(u*2.6),()=>{
 shape('M-52 15 L-57 -16 Q-5 -38 52 -16 L53 16 Q0 0 -52 15Z',cream,ink,6)
 line('M-51 -2 Q0 -18 51 -1','#685965',8)
 shape('M-31 -22 Q-60 -54 -48 -76 Q-42 -87 -31 -81 L-30 -134 C-31 -163 -3 -165 -2 -135 L0 -82 Q14 -89 22 -79 Q39 -83 44 -67 Q59 -63 52 -46 L34 -18 Q1 -29 -31 -22Z','#ffe0ce',ink,6)
 line('M-29 -78 Q-2 -77 -15 -53 M20 -79 L19 -63 M42 -68 L39 -56','#b26b59',4)
 }))
},
front({t,group,line,ink,cream,rose,fade}){
 let u=key(t,11,0,18,1.1,21,1,46,1,54,0)
 if(!u)return
 group(1052,393,.08,u,()=>{
 for(let w of [20,11])line('M-68 -31 V31 H-41 L5 67 V-67 L-41 -31Z',w===20?ink:cream,w)
 line('M39 -24 L86 24 M86 -24 L39 24',rose,14)
 })
}})
