async function aiSettings(){
  const view=node('div',page,undefined,'ai-view');
  const text=(...args)=>t(...args);
  status(text('手动保存','Save changes manually','手動で保存'));
  const info=await api.ai('read');
  if(!view.isConnected)return;
  const header=node('div',view,undefined,'ai-banner');
  const icon=node('img',header);icon.src='../picture/amadeus-icon.png';icon.alt='';
  const intro=node('div',header);
  node('b',intro,text('和 Kurisu 聊天','Chat with Kurisu','Kurisu と話す'));
  node('p',intro,text('右键桌宠，随时开始对话。','Right-click Kurisu to start a conversation.','右クリックですぐにお話しできます。'));
  const start=button(header,text('开始聊天','Open chat','チャット'),()=>api.ai('open'),'ai-primary');
  start.id='ai-open';start.disabled=!info.configured;
  const form=node('div',view,undefined,'ai-form panel');
  function field(label,id,placeholder,value='',tag='input'){
    const wrap=node('label',form);node('span',wrap,label);
    const el=node(tag,wrap);el.id='ai-'+id;el.placeholder=placeholder;el.value=value||'';
    el.autocomplete='off';el.spellcheck=false;return el;
  }
  const url=field(text('接口地址 · OpenAI 兼容','Base URL · OpenAI compatible','接続先 · OpenAI 互換'),'url','https://api.openai.com/v1',info.url);
  url.maxLength=1024;
  const presets=node('div',form,undefined,'ai-presets');
  for(const [name,address] of [['OpenAI','https://api.openai.com/v1'],['DeepSeek','https://api.deepseek.com/v1'],['Ollama','http://127.0.0.1:11434/v1'],['LM Studio','http://127.0.0.1:1234/v1']])
    button(presets,name,()=>{if(url.value!==address){url.value=address;key.value='';model.value='';dirty();}model.focus();});
  const model=field(text('模型名称','Model','モデル名'),'model',text('填写服务商提供的模型 ID','Model ID from your provider','モデル ID を入力'),info.model);
  model.maxLength=150;
  const key=field('API Key','key',info.hasKey?text('已加密保存，留空沿用','Encrypted · leave blank to keep','暗号化済み・空欄で維持'):text('无需密钥可留空','Optional for local models','不要な場合は空欄'));
  key.type='password';key.autocomplete='new-password';key.maxLength=4096;
  const prompt=field(text('角色偏好（可选）','Personality (optional)','話し方（任意）'),'prompt',
    text('例如：回答简短一点，偶尔和我开个玩笑。','Keep it short, with a little dry humor.','短めに、少しユーモアを交えて。'),info.prompt,'textarea');
  prompt.maxLength=1200;prompt.rows=2;
  const streamRow=node('label',form,undefined,'ai-stream');
  const stream=node('input',streamRow);stream.id='ai-stream';stream.type='checkbox';stream.checked=info.stream!==false;
  node('span',streamRow,text('逐字显示回复','Stream replies','ストリーミング表示'));
  node('p',form,text('仅使用信任的服务。密钥由 Windows 加密保存。测试和对话会向上述地址发送请求，可能计费。','Use a trusted endpoint. Windows encrypts the key. Tests and messages go to this endpoint and may incur fees.','信頼できる接続先のみ使用してください。キーは Windows で暗号化されます。テストと会話は送信先で課金される場合があります。'));
  const controls=node('div',view,undefined,'ai-controls');
  const remove=button(controls,text('移除配置','Remove setup','設定を削除'),()=>run('remove'));
  remove.hidden=!info.configured;
  const test=button(controls,text('测试连接','Test connection','接続テスト'),()=>run('test'));
  test.id='ai-test';
  const saveBtn=button(controls,text('保存并聊天','Save & chat','保存して話す'),()=>run('save'),'ai-primary');
  saveBtn.id='ai-save';
  let confirming=false;
  function dirty(){
    start.disabled=true;confirming=false;
    remove.textContent=text('移除配置','Remove setup','設定を削除');
    status(text('尚未保存','Unsaved changes','未保存'));
  }
  form.oninput=dirty;
  url.oninput=()=>{key.value='';};
  async function run(action){
    if(action==='remove'&&!confirming){
      confirming=true;remove.textContent=text('确认移除','Confirm removal','削除する');
      status(text('将清除配置和会话','Clears settings and chat','設定と履歴を消去します'));return;
    }
    const data={url:url.value,model:model.value,key:key.value,prompt:prompt.value,stream:stream.checked};
    const inputs=[...view.querySelectorAll('button,input,textarea')];
    const previous=inputs.map(el=>el.disabled);
    inputs.forEach(el=>el.disabled=true);
    status(action==='test'?text('连接中…','Connecting…','接続中…'):text('保存中…','Saving…','保存中…'));
    const result=await api.ai(action,data).catch(()=>({error:'network'}));
    if(!view.isConnected)return;
    inputs.forEach((el,i)=>el.disabled=previous[i]);
    if(result.error)return status(chatError(result.error,state.language),true);
    if(action==='test')return status(text('✓ 连接成功 · 测试不保存','✓ Connected · test only','✓ 接続成功・テストのみ'));
    key.value='';
    if(action==='save')await api.ai('open');
    if(view.isConnected){
      render();
      status(action==='save'?text('✓ 已保存','✓ Saved','✓ 保存しました'):text('已移除','Removed','削除しました'));
    }
  }
}
