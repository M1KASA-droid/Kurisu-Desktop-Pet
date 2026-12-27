const wheel=document.querySelector('nav');
const lang=new URLSearchParams(location.search).get('lang')||'zh';
const labels=kurisuLocale(lang);
document.documentElement.lang=lang;
wheel.setAttribute('aria-label',labels.launch);
function shortcut(site,x,y){
  site={...site,name:labels.site(site)};
  const btn=document.createElement('button');
  btn.id=site.id;
  btn.title=site.name+(site.url?' · '+site.url:'');
  btn.setAttribute('aria-label',site.name);
  btn.style.setProperty('--x',x+'px');
  btn.style.setProperty('--y',y+'px');
  const label=document.createElement('span');
  label.className='site-label';
  label.textContent=site.name;
  btn.append(siteIcon(site),label);
  wheel.append(btn);
}
window.desktopPet.sites().then(sites=>{
  const n=sites.length;
  const diameter=[72,68,62,56,50][Math.max(0,n-6)];
  const radius=122-diameter/2;
  wheel.style.setProperty('--diameter',diameter+'px');
  wheel.style.setProperty('--radius',radius+'px');
  sites.forEach((site,i)=>{
    const angle=i*2*Math.PI/n;
    shortcut(site,Math.round(radius*Math.sin(angle)),Math.round(-radius*Math.cos(angle)));
  });
  shortcut({id:'chrome',name:'Chrome'},0,0);
});
document.addEventListener('click',event=>{
  window.desktopPet.chooseMenu(event.target.closest('button')?.id || 'dismiss');
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')window.desktopPet.chooseMenu('dismiss');
});
