const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const frost=t=>key(t,4,0,20,1,64,1,70,0)
const shake=t=>sin(t*2.6)*key(t,10,0,23,4,46,4,63,13,66,0)
const burst=t=>Math.max(0,1-((t-72)/9)**2)
function cube({t,group,shape,line,dot,ink,cream,ice,fade},back){
let u=frost(t);if(!u)return
fade(u,()=>group(600+shake(t),1250,0,1,()=>{
shape('M-421 -25 L-478 -1056 L-359 -1218 L286 -1260 L462 -1117 L423 -15 L210 24 L-186 24Z',back?'#5399bc':'#85dcff42','#b7f2ff',11)
if(back)return
shape('M-421 -25 L-478 -1056 L-353 -960 L-290 -79Z M462 -1117 L334 -1020 L286 -1260Z M423 -15 L323 -122 L334 -1020 L462 -1117Z','#f3ffff55',ice,6)
line('M-478 -1056 L-353 -960 L334 -1020 M-290 -79 L323 -122',cream,8)
line('M-390 -835L-363 -485 M392 -895L381 -671',cream,16)
for(let i=0;i<10;i++)dot(370*cos(i*3),-584+433*sin(i*3),10+i%4*6,null,ice,5)
if(t>35)line('M-421 -445 L-201 -351 L-241 -263 L-75 -209 M-201 -351 L-120 -393',cream,9)
if(t>50)line('M446 -702 L267 -658 L335 -567 L183 -476 L215 -332 M335 -567 L413 -520',cream,10)
},u))
}
run(__dirname,{name:'Flash Freeze',n:99,shots:[15,40,59,72],
pose(t){let u=frost(t),h=burst(t);return{x:shake(t),nod:-.065*u+.1*h,lean:.02*u,dip:u*43+key(t,0,0,78,0,84,55,94,0),y:-131*h,hair:.09*burst(t-4),fly:.13*h,feet:.17*h,blink:t>58&&t<77,mouth:t>15&&t<60?'pout':t>=63&&t<79?17:0,blush:.56*h}},
behind(e){cube(e,true)},
front(e){cube(e,false)
let {t,group,shape,cream,fade,ice}=e
for(let i=0;i<22;i++){
let d=t-64-i%4;if(d<0||d>23)continue
let s=i%2?1:-1
fade(1-d/23,()=>group(600+s*(215+147*cos(7*i)+14*d),672+451*sin(23*i)-21*d+1.7*d*d,i+.17*d,.4+.23*(i%4),()=>shape('M-55 -29L22 -73L49 43L-21 67Z',ice,cream,8)))
}
}})
