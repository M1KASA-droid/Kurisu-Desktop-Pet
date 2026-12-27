const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const reach=t=>key(t,2,0,15,1,23,.84,33,1,46,.93,53,1.12,71,0)
run(__dirname,{name:'Catch a Star',n:83,shots:[12,22,41,56],
pose(t){let u=reach(t);return {arm:{u,x:128+138*u,y:-98-148*u},lean:u*.051,nod:.105*u,hair:-.052*reach(t-5),dip:key(t,17,0,23,41,30,0,46,20,53,-8,65,0),blink:t>=21&&t<25||t>51&&t<55,mouth:t>27&&t<65?'smile':0,blush:.53*u}},
hand({p,fade,group,shape,ink,line,cream}){
 let {u,x,y}=p.arm;if(!u)return
 fade(smooth(u*3),()=>group(x,y,.42,smooth(u*2),()=>{
 shape('M-47 8 L-49 -24 Q0 -31 49 -22 L47 14Z',cream,ink,6)
 line('M-45 -8 H45','#745866',7)
 shape('M-31 -26 Q-81 -65 -56 -77 Q-43 -83 -18 -64 Q37 -62 74 -91 Q101 -94 84 -62 Q71 -41 34 -23Z','#ffdfcf',ink,6)
 line('M54 -61 L82 -77','#b87368',4)
 }))
},
front({t,group,star,gold,cream,shape,fade}){
 const X=t=>key(t,0,1160,22,930,34,967,46,950,53,994,69,1260)
 const Y=t=>t<22?-158+833*(t/22)**2:key(t,22,675,30,532,38,601,47,635,54,417,68,-134)
 let s=key(t,0,0,8,1,20,1,22,.65,29,1,49,1,54,1.25,67,0)
 for(let i=1;i<6;i++)if(t<24||t>53)star(X(t-i),Y(t-i),s*(28-4*i),cream,t*.2)
 if(s)group(X(t),Y(t),t<22?t*.29:t>50?(t-50)*.33:.12*sin(t*.3),s,()=>{
 shape('M0 -79 L23 -26 L79 -22 L36 15 L48 74 L0 44 L-53 73 L-38 14 L-80 -24 L-24 -27Z',gold,cream,9)})
 for(let j=0;j<7;j++){let a=j*PI*2/7,v=clamp((t-22)/16);star(930+150*v*cos(a),666+133*v*sin(a),25*sin(v*PI),gold,a)}
}})
