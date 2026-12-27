'use strict';
const $=s=>document.querySelector(s),api=window.talk,log=$('#log'),input=$('textarea'),send=$('#send');
let config={},current=null,serial=0;
const t=(zh,en,ja)=>config.language==='ja'?ja:config.language==='en'?en:zh;
function label(id,value){
  $(id).title=value;$(id).setAttribute('aria-label',value);
}
function controls(){
  send.disabled=!config.configured||(!current&&!input.value.trim());
  send.classList.toggle('stop',!!current);
  label('#send',current?t('停止','Stop','停止'):t('发送','Send','送信'));
  log.hidden=!log.childElementCount;
  $('#welcome').hidden=!log.hidden;
}
function refresh(info){
  config=info;
  const ready=config.configured;
  document.documentElement.lang=config.language;
  document.body.classList.toggle('ready',ready);
  $('#model').textContent=ready?config.model:t('尚未配置','Not configured','未設定');
  $('#model').title=ready?config.url:'';
  label('#settings',t('API 设置','API settings','API 設定'));
  label('#clear',t('清空对话','Clear chat','履歴を消去'));
  label('#close',t('关闭','Close','閉じる'));
  $('#welcome b').textContent=ready?t('今天想聊点什么？','What’s on your mind?','今日は何を話す？'):t('先连接一个模型吧','Connect a model','モデルを接続しましょう');
  $('#welcome p').textContent=ready?t('遇到难题了？说来听听。','Stuck on something? Let’s work it out.','困ったことがあれば、聞かせて。'):t('填入自己的 API，或连接本机模型。','Use your own API or a local model.','お使いの API またはローカルモデルを設定してください。');
  $('#setup').hidden=ready;$('#setup').textContent=t('配置 API','Set up API','API 設定');
  $('footer').hidden=!ready;
  input.placeholder=t('给 Kurisu 发消息…','Message Kurisu…','メッセージを入力…');
  $('#hint').textContent=t('Enter 发送 · Shift + Enter 换行 · 退出即清空','Enter to send · Shift + Enter for a new line · Clears on quit','Enter で送信 · Shift + Enter で改行 · 終了時に消去');
  controls();if(ready)input.focus();
}
function add(role,text){
  const row=document.createElement('article');row.className=role;
  if(role==='assistant'){
    const img=document.createElement('img');img.src='../picture/amadeus-icon.png';img.alt='Kurisu';row.append(img);
  }
  const div=document.createElement('div');div.textContent=text;
  row.append(div);log.append(row);log.scrollTop=log.scrollHeight;
  return div;
}
function reset(){
  current=null;serial++;log.replaceChildren();input.value='';$('#notice').textContent='';controls();
}
api.onReset(reset);
api.onState(refresh);
api.onDelta((id,part)=>{
  if(current?.id!==id)return;
  const follow=log.scrollHeight-log.scrollTop-log.clientHeight<55;
  current.node.append(part);
  if(follow)log.scrollTop=log.scrollHeight;
});
$('#setup').onclick=$('#settings').onclick=()=>api.command('settings');
$('#close').onclick=()=>api.command('close');
$('#clear').onclick=()=>{api.command('clear');reset();input.focus();};
input.oninput=controls;
input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
    e.preventDefault();
    if(!current&&!send.disabled)$('form').requestSubmit();
  }
};
document.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing)api.command('close');};
$('form').onsubmit=async e=>{
  e.preventDefault();
  if(current){api.command('stop');return;}
  const text=input.value.trim();
  if(!text||!config.configured)return;
  $('#notice').textContent='';input.value='';
  add('user',text);
  const id=++serial,node=add('assistant','');
  current={id,node};node.classList.add('pending');controls();log.scrollTop=log.scrollHeight;input.focus();
  const result=await api.send(text,id).catch(()=>({error:'network'}));
  if(current?.id!==id)return;
  current=null;node.classList.remove('pending');
  if(result.error){
    $('#notice').textContent=chatError(result.error,config.language);
    if(!node.textContent){
      const row=node.parentElement;
      row.previousElementSibling?.remove();row.remove();
      if(!input.value)input.value=text;
    }
  }
  while(log.childElementCount>20)log.firstElementChild.remove();
  controls();
};
api.read().then(info=>{
  for(const msg of info.messages)add(msg.role,msg.content);
  refresh(info);log.scrollTop=log.scrollHeight;
});
