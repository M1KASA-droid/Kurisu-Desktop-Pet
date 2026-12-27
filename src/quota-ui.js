'use strict';
function quotaText(data,language){
  const pick=(zh,en,ja)=>language==='ja'?ja:language==='en'?en:zh;
  const errors={
    url:pick('请填 HTTPS 地址，本机可用 HTTP','Use HTTPS or local HTTP','HTTPS またはローカル HTTP'),
    key:pick('请填写查询密钥','Enter a query key','キーを入力してください'),
    auth:pick('请检查密钥和权限','Check key and access','キーと権限を確認'),
    rate:pick('查询频繁，稍后再试','Rate limited, retry later','しばらくお待ちください'),
    storage:pick('无法读写加密配置','Storage unavailable','暗号化設定を確認'),
    format:pick('检查接口与字段','Check URL and fields','URL と項目を確認'),
    network:pick('查询失败，请稍后再试','Query failed, retry later','取得できませんでした')
  };
  if(data.error)return errors[data.error]||errors.network;
  if(data.lines?.[0]==='unlimited')return pick('未设密钥上限','No key cap','キー上限なし');
  return data.lines?.join('  ·  ')||pick('正在查询…','Checking…','取得中…');
}
async function quotaSettings(){
  const view=node('div',page,undefined,'ai-view quota-view');
  status(t('手动保存','Save changes manually','手動で保存'));
  let saved=await api.quota('read');
  if(!view.isConnected)return;
  const sources={codex:'ChatGPT / Codex',deepseek:'DeepSeek',openrouter:'OpenRouter',custom:t('自定义','Custom','カスタム')};
  const header=node('div',view,undefined,'ai-banner');
  const intro=node('div',header);
  node('b',intro,t('查看额度','View Usage','残りの利用枠'));
  node('p',intro,t('右键和托盘共用此设置，不影响聊天。','For the pet and tray menus. Chat settings stay separate.','右クリックとトレイに反映。チャット設定とは独立です。'));
  const badge=node('b',header,undefined,'quota-badge');
  const choices=node('div',view,undefined,'ai-presets');
  const form=node('div',view,undefined,'ai-form panel');
  const controls=node('div',view,undefined,'ai-controls');
  let source,fields,busy=false;
  const tabs={};
  for(const [id,label] of Object.entries(sources))tabs[id]=button(choices,label,()=>{if(source!==id)select(id);});
  const reset=button(controls,t('恢复默认','Reset to Codex','初期設定に戻す'),()=>select('codex'));
  const test=button(controls,t('测试查询','Test query','取得テスト'),()=>run('test'));
  const save=button(controls,t('保存来源','Save source','保存'),()=>run('save'),'ai-primary');
  test.id='quota-test';save.id='quota-save';
  const result=node('output',form);
  function dirty(){
    result.hidden=true;status(t('尚未保存','Unsaved changes','未保存'));
  }
  function field(id,label,hint='',options){
    const wrap=node('label',form,undefined,options||['url','key'].includes(id)?'':'half');
    node('span',wrap,label);
    const el=fields[id]=node(options?'select':'input',wrap);
    el.id='quota-'+id;
    if(options)for(const [value,name] of Object.entries(options))node('option',el,name).value=value;
    else{
      el.placeholder=hint;el.autocomplete='off';el.spellcheck=false;
      el.maxLength=({name:22,unit:10,key:4096,url:1024})[id]||160;
    }
    if(saved.source===source&&saved[id]!=null)el.value=saved[id];
    return el;
  }
  function select(id){
    source=id;fields={};form.replaceChildren();
    for(const [name,el] of Object.entries(tabs))el.setAttribute('aria-pressed',name===source);
    badge.textContent=sources[saved.source]||'—';
    reset.disabled=id==='codex';test.hidden=id==='codex';
    const hints={
      codex:t('显示本机已登录 Codex 的 5 小时与每周剩余额度。','Show five-hour and weekly limits from local Codex.','ローカル Codex の5時間・週間の残量を表示します。'),
      deepseek:t('查询账户可用余额，保留原币种。','Available balance in the original currency.','元の通貨で残高を表示します。'),
      openrouter:t('查询此密钥的剩余消费上限，与账户余额不同。','Shows the remaining cap for this key only.','アカウント残高とは別にキーの残り利用枠を表示します。'),
      custom:t('使用返回 JSON 的 GET 接口。例：返回 {"data":{"balance":12}} 时填 data.balance。','Use a GET endpoint returning JSON. For {"data":{"balance":12}}, enter data.balance.','GET で JSON を取得します。例：{"data":{"balance":12}} なら data.balance。')
    };
    node('b',form,hints[id]);
    if(id==='custom'){
      field('name',t('显示名称','Display name','表示名'),'My AI');
      field('unit',t('单位','Unit','単位'),'USD / % / tokens');
      field('url',t('查询地址 · 不含参数或密钥','Query URL without parameters or keys','URL（パラメーター・キーを除く）'),'https://api.example.com/balance');
      field('path',t('剩余量字段 / 已用量字段','Remaining / used field','残量または使用量'),'data.balance');
      field('total',t('总量字段（填后减去已用量）','Total field (optional, subtracts used)','総量（入力時は使用量を引く）'),'data.limit');
      field('auth',t('认证方式','Authentication','認証'),'',{Bearer:'Authorization · Bearer','x-api-key':'x-api-key','api-key':'api-key',none:t('无需认证','None','なし')});
    }else if(id!=='codex')node('p',form,id==='deepseek'?'api.deepseek.com/user/balance':'openrouter.ai/api/v1/key');
    if(id!=='codex'){
      const key=field('key','API Key',saved.source===source&&saved.hasKey?t('留空沿用同一地址的密钥','Blank keeps key for same URL','同じ URL なら空欄で維持'):t('填写查询密钥','Enter a query key','取得用キー'));
      key.type='password';key.autocomplete='new-password';
      if(fields.auth){
        fields.auth.onchange=()=>{key.value='';key.parentElement.hidden=fields.auth.value==='none';};
        fields.url.oninput=()=>key.value='';
        fields.auth.onchange();
      }
      node('p',form,t('仅向可信服务发送查询密钥。密钥由 Windows 加密保存，测试查询不会保存。','Only use trusted services. Windows encrypts the key. Testing does not save.','信頼できる接続先のみ使用してください。キーは Windows で暗号化されます。テストでは保存されません。'));
    }
    if(saved.hasKey&&saved.source!==id)node('p',form,t('保存后移除原查询密钥。','Saving removes the previous query key.','保存すると以前のキーを削除します。'));
    form.append(result);result.hidden=true;form.oninput=dirty;
    if(id!==saved.source)dirty();else status(t('当前来源','Active source','現在の設定')+' · '+sources[id]);
  }
  async function run(action){
    if(busy)return;
    busy=true;
    const data={source,...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]))};
    const enabled=[...view.querySelectorAll('button:enabled,input:enabled,select:enabled')];
    enabled.forEach(el=>el.disabled=true);
    result.hidden=false;result.textContent='…';
    const response=await api.quota(action,data).catch(()=>({error:'network'}));
    enabled.forEach(el=>el.disabled=false);busy=false;
    if(!view.isConnected)return;
    if(response.error||action==='test'){
      result.classList.toggle('error',!!response.error);
      result.textContent=quotaText(response,state.language);return;
    }
    saved=response;select(saved.source);status(t('✓ 已保存','✓ Saved','✓ 保存しました'));
  }
  select(sources[saved.source]?saved.source:'codex');
}
