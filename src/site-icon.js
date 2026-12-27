function siteIcon(site){
  const icon=document.createElement('span');
  icon.className='site-icon';
  icon.setAttribute('aria-hidden','true');
  icon.textContent=Array.from(site.name)[0].toUpperCase();
  const image=new Image();
  image.alt='';
  image.onload=()=>icon.replaceChildren(image);
  if(/^https?:\/\/(www\.)?(x|twitter)\.com\//i.test(site.url)){
    image.src='icons/x.svg';
  }else if(site.id.startsWith('site-')){
    window.desktopPet.siteIcon(site.id).then(data=>{if(data)image.src=data;}).catch(()=>{});
  }else image.src='icons/'+site.id+'.svg';
  return icon;
}
