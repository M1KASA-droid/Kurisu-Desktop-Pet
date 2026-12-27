'use strict';
const api=window.desktopPet;
const $=s=>document.querySelector(s);
const page=$('#page'),statusBox=$('#status');
let state,tab=new URLSearchParams(location.search).get('section')==='ai'?'ai':'settings',query='',filter='all',version=0;
api.onSection(section=>{if(section==='ai'&&tab!=='ai'){tab='ai';if(state)render();}});
const t=(zh,en,ja)=>state?.language==='ja'?ja:state?.language==='en'?en:zh;
function status(text='',error=false){
  statusBox.classList.toggle('error',error);
  statusBox.textContent=text;
}
function node(tag,parent,text,cls){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  parent.append(el);
  return el;
}
function button(parent,label,fn,cls){
  const b=node('button',parent,label,cls);
  b.onclick=fn;
  return b;
}
function toggle(parent,label,value,fn){
  const control=node('input',parent);
  control.type='checkbox';
  control.setAttribute('aria-label',label);
  control.checked=value;
  control.onchange=()=>fn(control.checked);
  return control;
}
function select(parent,label,options,value,fn){
  const control=node('select',parent);
  control.setAttribute('aria-label',label);
  for(const [key,text] of options)node('option',control,text).value=key;
  control.value=value;
  control.onchange=()=>fn(control.value);
  return control;
}
async function save(patch){
  const seq=++version;
  Object.assign(state,patch);
  if(patch.language){query='';filter='all';}
  if(patch.language || patch.visible)render();
  if(patch.blocked && tab==='actions')populate();
  status(t('保存中…','Saving…','保存中…'));
  try{
    const updated=await api.save(patch);
    if(seq!==version)return;
    state=updated;
    status(t('✓  已保存','✓  Saved','✓  保存しました'));
  }catch{
    if(seq!==version)return;
    state=await api.read();
    render();
    status(t('保存失败，请检查配置目录','Save failed. Check the settings folder.','保存できません。設定フォルダーをご確認ください'),true);
  }
}
function settings(){
  if(!state.visible)button(page,t('重新显示桌宠','Show Kurisu','Kurisu を表示'),()=>save({visible:true}));
  const hero=node('div',page,undefined,'hero');
  const img=node('img',node('div',hero,undefined,'portrait'));
  img.alt='Kurisu';
  img.src='../picture/amadeus-default.png';
  const scale=node('div',hero,undefined,'scale');
  const bar=node('div',scale,undefined,'inline');
  const title=node('h2',bar,t('桌宠大小','Kurisu size','Kurisu のサイズ'));
  const out=node('output',bar);
  const slider=node('input',scale);
  Object.assign(slider,{id:'size',type:'range',min:80,max:480,value:state.size});
  slider.setAttribute('aria-label',title.textContent);
  slider.oninput=()=>{
    out.value=slider.value+' px';
    img.height=80+Math.round(Number(slider.value)*.16);
  };
  slider.oninput();
  slider.onchange=()=>save({size:Number(slider.value)});
  node('p',scale,t('也可以按住桌宠，滚动鼠标滚轮缩放。','You can also hold the left mouse button on Kurisu and scroll.','左ボタンを押したままホイールを回しても変更できます。'));
  let panel=node('div',page,undefined,'panel');
  function row(key,name,info,options){
    const line=node('label',panel,undefined,'row');
    const copy=node('div',line);
    node('b',copy,name);
    if(info)node('p',copy,info);
    const edit=value=>save({[key]:key==='interval'?Number(value):value});
    const field=options?select(line,name,options,state[key],edit):toggle(line,name,state[key],edit);
    field.id=key;
  }
  const langs=[['zh','简体中文'],['en','English'],['ja','日本語']];
  row('language',t('语言','Language','言語'),t('同步切换菜单、管理器和角色台词。','Applies to menus, the manager and dialogue.','メニュー、設定、セリフに同じ言語を使います。'),langs);
  panel=node('div',page,undefined,'panel');
  row('interval',t('随机动画间隔','Time between actions','ランダム再生の間隔'),t('动作结束后，在待机状态下等待。','Time spent idle after each action.','アクション終了後の待機時間です。'),[[4,t('4–7 秒','4–7 seconds','4～7秒')],[15,t('15–18 秒','15–18 seconds','15～18秒')],[60,t('60–63 秒','60–63 seconds','60～63秒')],[0,t('仅手动播放','Manual only','手動のみ')]]);
  row('bubbles',t('对话气泡','Speech bubbles','吹き出し'),t('随机动画结束后说一句话。','Speak once after a random action ends.','ランダム再生の後にひと言話します。'));
  row('fullscreen',t('全屏游戏模式','Fullscreen game mode','全画面ゲームモード'),t('进入全屏时自动隐藏，退出后恢复。','Hide during fullscreen sessions and return afterwards.','全画面では自動的に隠れ、元に戻すと再表示されます。'));
}
function actions(){
  node('p',page,t('关闭的动作将从随机播放和右键 「动画」 列表中移除，原文件会保留。','Disabled actions stay on disk but leave random playback and the Action menu.','オフにした動作はランダム再生と右クリックの一覧から外れます。ファイルは残ります。'));
  const tools=node('div',page,undefined,'tools');
  const search=node('input',tools);
  Object.assign(search,{type:'search',placeholder:t('搜索动画名称','Search by name','アクションを検索'),value:query});
  search.oninput=()=>{query=search.value;populate(true);};
  select(tools,t('筛选','Filter','絞り込み'),[['all',t('全部','All','すべて')],['on',t('已启用','Enabled','有効')],['off',t('已屏蔽','Disabled','無効')]],filter,v=>{filter=v;populate(true);});
  button(tools,t('全部启用','Enable all','すべて有効'),()=>save({blocked:[]}));
  button(tools,t('全部屏蔽','Disable all','すべて無効'),()=>save({blocked:state.names.slice()}));
  node('small',page).id='counts';
  node('div',page,undefined,'list');
  populate();
}
function populate(reset=false){
  const list=$('.list'),scroll=list.scrollTop;
  const blocked=new Set(state.blocked);
  list.replaceChildren();
  const {title}=kurisuLocale(state.language);
  const names=state.names.filter(name=>title(name).toLowerCase().includes(query.trim().toLowerCase()) &&
    (filter==='all' || blocked.has(name)===(filter==='off')));
  const count=state.names.length;
  $('#counts').textContent=t('已启用 '+(count-blocked.size)+' / '+count+'　·　当前显示 '+names.length,
    (count-blocked.size)+' / '+count+' enabled   ·   '+names.length+' shown','有効 '+(count-blocked.size)+' / '+count+'　·　表示中 '+names.length+'件');
  if(!names.length)node('p',list,t('没有符合条件的动画。','No matching actions.','該当するアクションがありません。'));
  for(const name of names.sort((a,b)=>title(a).localeCompare(title(b),state.language,{numeric:true}))){
    const caption=title(name);
    const item=node('div',list,undefined,'clip');
    const play=button(item,'▶',async()=>{
      const ok=await api.play(name);
      status(ok?t('已点播 ','Requested: ','再生リクエスト　 ')+caption:t('请先显示桌宠','Show Kurisu first','先に Kurisu を表示してください'),!ok);
    },'play');
    play.disabled=blocked.has(name);
    play.title=t('在桌宠上播放 · ','Play on Kurisu · ','Kurisu で再生・')+caption;
    node('span',item,caption);
    toggle(item,caption,!blocked.has(name),on=>{
      if(on)blocked.delete(name);else blocked.add(name);
      save({blocked:[...blocked]});
    });
  }
  list.scrollTop=reset?0:scroll;
}
async function websites(){
  const root=node('div',page,undefined,'sites');
  const intro=node('div',root,undefined,'inline');
  node('p',intro,t('双击桌宠打开轮盘。中央的 Chrome 按钮不占网站名额。','Double-click Kurisu to open the wheel. The center Chrome button uses no website slot.','ダブルクリックでホイールを開きます。中央の Chrome はサイト数に含みません。'));
  const count=node('b',intro);
  const form=node('form',root);
  const name=node('input',form);
  Object.assign(name,{placeholder:t('网站名称（选填）','Name (optional)','サイト名（任意）'),maxLength:32});
  const url=node('input',form);
  Object.assign(url,{placeholder:t('网址，例如 example.com','URL, e.g. example.com','URL（例 example.com）'),required:true,maxLength:2048,spellcheck:false});
  for(const input of [name,url])input.setAttribute('aria-label',input.placeholder);
  const add=node('button',form,t('＋ 添加网站','＋ Add site','＋ サイトを追加'));
  const info=node('p',root);
  const list=node('div',root,undefined,'panel');
  let busy=false;
  function display(items){
    count.textContent=items.length+' / 10';
    name.disabled=url.disabled=add.disabled=items.length>=10;
    info.textContent=add.disabled?t('已达到 10 个网站的上限，删除一个后即可添加。','All 10 slots are full. Remove a website to add another.','上限の10件です。追加するには1件削除してください。'):
      t('支持 HTTP 和 HTTPS，未填写协议时默认使用 HTTPS。','HTTP and HTTPS are supported. HTTPS is the default.','HTTP と HTTPS に対応。省略すると HTTPS になります。');
    list.replaceChildren();
    if(!items.length)node('div',list,t('还没有网站，轮盘只显示 Chrome。','No sites yet. Only Chrome appears on the wheel.','サイトがありません。ホイールには Chrome だけが表示されます。'),'row');
    for(const site of items){
      const row=node('div',list,undefined,'row');
      row.append(siteIcon(site));
      const copy=node('div',row);
      node('b',copy,kurisuLocale(state.language).site(site));
      node('p',copy,site.url).title=site.url;
      const remove=button(row,t('删除','Remove','削除'),()=>{
        if(busy)return;
        remove.hidden=true;
        const confirm=button(row,t('确认删除','Confirm','削除する'),()=>change({remove:site.id}),'remove');
        const cancel=button(row,t('取消','Cancel','キャンセル'),()=>{
          confirm.remove();cancel.remove();remove.hidden=false;
        });
      },'remove');
    }
  }
  async function change(edit){
    if(busy)return;
    busy=true;
    try{
      const result=await api.changeSite(edit);
      if(result.error)throw Error(result.error);
      if(!edit.remove)form.reset();
      display(result.items);
      if(root.isConnected)status(t('✓  已保存','✓  Saved','✓  保存しました'));
    }catch(e){
      const msg={duplicate:t('该网址已添加','URL already added','この URL は登録済みです'),invalid:t('请输入有效的 HTTP 或 HTTPS 网址','Enter a valid HTTP or HTTPS URL','有効な HTTP または HTTPS の URL を入力してください'),limit:t('最多添加 10 个网站','Maximum of 10 websites','サイトは10件までです')};
      if(root.isConnected)status(msg[e.message]||t('保存失败','Save failed','保存できませんでした'),true);
    }finally{busy=false;}
  }
  form.onsubmit=e=>{e.preventDefault();change({name:name.value,url:url.value});};
  display(await api.sites());
}
function guide(){
  status('Kurisu  ·  Windows');
  const manual=node('div',page,undefined,'manual');
  const top=node('div',manual,undefined,'manual-tools');
  const search=node('input',top);
  search.type='search';
  search.placeholder=t('搜索操作、设置或问题','Search controls, settings or issues','操作・設定・トラブルを検索');
  search.setAttribute('aria-label',search.placeholder);
  const expand=button(top,'',toggleAll);
  const quick=node('section',manual,undefined,'manual-quick');
  node('h2',quick,t('常用操作速查','Quick reference','基本操作早見表'));
  for(const [key,action] of [
    [t('右键单击','Right-click','右クリック'),t('打开菜单','Open menu','メニュー')],
    [t('左键双击','Double-click','左ダブルクリック'),t('网站轮盘','Website wheel','サイト一覧')],
    [t('左键 + 滚轮','Hold left + scroll','左ボタン＋ホイール'),t('调整大小','Resize','サイズ変更')],
    ['Ctrl + Alt + P',t('显示 / 隐藏','Show / hide','表示 / 非表示')]
  ]){
    const item=node('div',quick);
    node('kbd',item,key);node('span',item,action);
  }
  const info=node('p',manual,undefined,'manual-info');
  info.setAttribute('role','status');
  const chapters=[];
  function group(title,rows,section){
    const box=node('details',manual);
    const head=node('summary',box);
    node('span',head,String(chapters.length+1).padStart(2,'0'));
    node('b',head,title);
    const dl=node('dl',box);
    const entries=rows.map(([key,value])=>{
      const line=node('div',dl);
      node('dt',line,key);
      node('dd',line,value);
      return line;
    });
    chapters.push({box,title,entries});
    box.ontoggle=sync;
    if(section){
      const link=document.querySelector('nav [data-page="'+section+'"]');
      button(box,t('前往','Open','開く')+' · '+link.textContent+'  →',()=>link.click(),'manual-link');
    }
    return box;
  }
  function sync(){
    const all=chapters.filter(c=>!c.box.hidden).every(c=>c.box.open);
    expand.textContent=all?t('全部收起','Collapse all','すべて閉じる'):t('全部展开','Expand all','すべて開く');
  }
  function toggleAll(){
    const visible=chapters.filter(c=>!c.box.hidden);
    const open=visible.some(c=>!c.box.open);
    for(const c of visible)c.box.open=open;
    sync();
  }
  group(t("基本操作与移动","Controls and movement","基本操作と移動"),[
    [t("打开菜单","Open the menu","メニューを開く"),t("右键选择管理器、聊天、动画、文件夹、额度或退出。按 Esc 关闭菜单。","Right-click Kurisu for the manager, chat, actions, files, usage or exit. Press Esc to dismiss the menu.","右クリックで管理、チャット、アクション、フォルダー、利用枠、終了を選べます。Esc で閉じます。")],
    [t("播放中的操作","During playback","再生中の操作"),t("单击和拖动保留当前动画。右键单击或左键双击会中断动画并回到待机状态。","Clicking or dragging keeps the action playing. Right-clicking or double-clicking returns Kurisu to idle.","クリックとドラッグでは再生を続けます。右クリックまたは左ダブルクリックで待機に戻ります。")],
    [t("移动与抛掷","Move or throw","移動・投げる"),t("按住左键拖动，松开后停在目标位置。快速甩动后松开可抛出角色，碰到屏幕边缘或任务栏时会回弹。","Hold the left button and drag to reposition. Flick and release to throw. Kurisu bounces off the screen edges and taskbar.","左ボタンを押したまま移動します。勢いをつけて離すと画面端やタスクバーで跳ね返ります。")],
    [t('缩放','Resize','サイズ変更'),t('按住左键滚动滚轮，向上放大，向下缩小。范围为 80–480 px。','Hold the left button and scroll up to grow or down to shrink (80–480 px).','左ボタンを押しながらホイールを上に回すと拡大、下に回すと縮小します（80～480 px）。')],
    [t('迷你模式','Mini mode','ミニモード'),t('把她往屏幕任一边缘推住约 0.4 秒，她会藏起来探头。沿边拖动可换位置，往屏幕内拉约 32 像素即可恢复。','Push against any edge for about 0.4 seconds to peek out. Drag along the edge to move or pull inward about 32 pixels to restore.','画面の端に約0.4秒押し当てると、顔だけのぞかせます。端に沿って移動でき、内側に約32ピクセル引くと元に戻ります。')]
  ]);
  group(t("角色互动与换装","Reactions and outfits","反応と着替え"),[
    [t('单击与连续点击','Click and repeat','クリックと連打'),t('左键单击会轻轻弹动。短时间内反复点，她会不耐烦，甚至跳开。','Click for a bounce. Repeated clicks can annoy her enough to dodge.','左クリックで軽く跳ねます。何度も続けて押すと、不機嫌になって逃げることもあります。')],
    [t('视线与摸头','Gaze and head pats','視線と頭なで'),t('移动鼠标引导视线，距离较远时头部也会轻转。不按键，在头顶左右来回滑动可摸头。','Move the pointer to guide her eyes and head. Stroke back and forth across her crown without clicking.','カーソルを目で追い、遠くでは顔も少し傾けます。ボタンを押さずに頭の上を左右になでてみてください。')],
    [t('画圈换装','Circle to change outfits','円を描いて着替え'),t('不按鼠标键，在人物身上顺时针或逆时针画一圈，即可切换日常服和白大褂。动作播放时会等到结束再换。','Move the pointer in a circle over Kurisu without clicking. Either direction switches between her jacket and lab coat after the current action.','ボタンを押さずに体の上で円を一周描くと、普段着と白衣が切り替わります。左右どちら回りでも、動作中なら終了後に着替えます。')],
    [t('待机、换装与睡眠','Idle, outfits and sleep','待機・着替え・睡眠'),t('待机时会呼吸、眨眼、飘动头发，在原装和白大褂之间随机换装。电脑闲置约一分钟后逐渐犯困，移动鼠标即可唤醒。','She breathes, blinks and sways her hair, switching between her usual outfit and lab coat. After a minute of inactivity she gets sleepy. Move the mouse to wake her.','待機中は呼吸やまばたきをし、髪が揺れます。普段着と白衣にランダムに着替えます。約1分操作しないと眠くなり、マウスを動かすと目覚めます。')]
  ]);
  group(t("外观、语言与播放间隔","Appearance, language and timing","表示・言語・再生間隔"),[
    [t('设置','Settings','設定'),t('拖动滑块调节大小。选择中文、英语或日语时，菜单、动画名称和台词会一起切换。可单独关闭对话气泡。修改自动保存。','Drag the size slider. Choose Chinese, English or Japanese for menus, action names and dialogue. Speech bubbles can be disabled separately. Changes save automatically.','スライダーでサイズを変更します。中国語・英語・日本語の選択はメニュー、アクション名、セリフに反映されます。吹き出しは個別にオフにできます。変更は自動保存されます。')],
    [t('随机动画间隔','Random actions','ランダム再生'),t('选择待机 4–7、15–18 或 60–63 秒后再播放动作。选「仅手动播放」可以保留待机和点播。','Choose an idle interval of 4–7, 15–18 or 60–63 seconds. Manual only keeps idle motion and on-demand playback.','待機時間は4～7秒、15～18秒、60～63秒から選べます。手動再生のみでも待機アニメーションは続きます。')],
    [t('作者主页','Creator profile','作者のプロフィール'),t('点击左下方的「作者主页」，用默认浏览器打开作者的 X 主页。','Use Creator profile at the lower left to open the creator’s X page in your default browser.','左下の「作者のプロフィール」から既定のブラウザーで作者の X を開きます。')]
  ],'settings');
  group(t("动画播放与管理","Playing and managing actions","アクションの再生と管理"),[
    [t('随机播放与点播','Random and manual playback','ランダム再生と手動再生'),t('随机动作结束后回到待机并说一句话。右键 「动画」 可搜索点播，管理器中的播放键也能点播。手动点播不会触发气泡。屏蔽全部动作仍保留待机与换装。','Random actions return to idle with a speech bubble. Search Action or press play in the manager for silent manual playback. Disabling all actions keeps idle motion and outfit changes.','ランダム再生が終わるとひと言話します。右クリックの「アクション」や管理画面で選んだ動作では話しません。すべて無効でも待機動作や着替えは続きます。')],
    [t('动画管理','Actions','アクション管理'),t('按名称搜索或按启用状态筛选，点击 ▶ 点播。屏蔽会将动作从随机播放和右键列表移除，不删除文件。可以全部启用或全部屏蔽。','Search by name or filter by status. Press ▶ to play. Disabling an action removes it from rotation and the menu without deleting files. You can enable or disable all at once.','名前や有効状態で絞り込み、▶ で再生します。無効にするとランダム再生とメニューから外れ、ファイルは残ります。一括切り替えもできます。')]
  ],'actions');
  group(t("网站轮盘与快捷方式","Website wheel and shortcuts","サイト一覧とショートカット"),[
    [t('网站管理','Websites','サイト管理'),t('需要 Google Chrome。粘贴网址，可选填名称，点击添加即可加入轮盘。点击移除只会删除快捷入口，不会关闭网页。','Requires Google Chrome. Paste a URL, optionally name it and click Add site. Removing a shortcut leaves open tabs untouched.','Google Chrome が必要です。URL と任意の名前を入力して追加します。削除しても開いているタブは閉じません。')],
    [t('左键双击','Double left-click','左ダブルクリック'),t('打开网站轮盘。中央启动 Chrome，外圈最多放 10 个网站。在「网站管理」中增删网站，图标会自动调整大小。配套扩展可复用默认六个网站的标签页，自定义网址直接在 Chrome 中打开。','The wheel launches Chrome in the center and up to 10 sites around it. Add or remove sites in Websites. Icons resize automatically. The extension can reuse tabs for the original six sites. Custom URLs open directly in Chrome.','中央は Chrome、周りには最大10件のサイトを登録できます。「サイト管理」で増減するとアイコンの大きさも変わります。専用拡張機能で初期の6サイトは開いているタブを再利用できます。追加サイトは Chrome で直接開きます。')]
  ],'websites');
  const extension=group(t("Chrome 扩展安装（可选）","Chrome extension (optional)","Chrome 拡張機能（任意）"),[
    ['Kurisu Quick Launch',t('建议安装，避免重复打开标签页。未安装时轮盘仍能打开网站。扩展只复用默认六个网站的标签页。','Install to switch to existing tabs for the six default sites. The wheel works without it but may open duplicate tabs.','初期登録の6サイトで既存のタブを再利用できます。拡張機能なしでもサイトを開けます。')],
    ['1 · chrome://extensions',t('在 Chrome 地址栏输入上方地址，按回车，开启右上角的「开发者模式」。','Enter the address above in Chrome and turn on Developer mode in the upper right.','上のアドレスを Chrome で開き、右上の「デベロッパー モード」をオンにします。')],
    ['2 · chrome-extension',t('点击下方按钮打开扩展文件夹，复制地址栏路径。回到 Chrome，点击「加载未打包的扩展程序」，粘贴路径并选择该文件夹。请保留此文件夹。','Open the extension folder below and copy its path. In Chrome, click Load unpacked, paste the path and select the folder. Keep the folder in place.','下のボタンでフォルダーを開き、パスをコピーします。Chrome で「パッケージ化されていない拡張機能を読み込む」を押し、そのフォルダーを選択します。フォルダーは削除しないでください。')],
    [t("3 · 验证安装","3 · Verify","3 · 動作確認"),t("确认 Kurisu Quick Launch 已启用。在 Chrome 中打开一个默认网站，再从轮盘选择同一网站，检查是否切换到原标签页。","Enable Kurisu Quick Launch. Open a default site in Chrome, then select it on the wheel to check that the existing tab is activated.","Kurisu Quick Launch を有効にします。初期登録のサイトを開き、一覧で同じサイトを選び、既存のタブに戻るか確認します。")]
  ]);
  const folder=button(extension,t('打开扩展文件夹','Open extension folder','拡張機能フォルダーを開く'),async()=>{
    if(!await api.openExtensionFolder().catch(()=>false))status(t('无法打开扩展文件夹','Cannot open extension folder','フォルダーを開けません'),true);
  },'extension-folder');
  folder.type='button';
  group(t("AI 对话配置与隐私","AI chat setup and privacy","AI チャットの設定とプライバシー"),[
    [t("1 · 选择服务","1 · Provider","1 · 接続先"),t("选择预设或填写兼容 OpenAI Chat Completions 的地址。远程服务使用 HTTPS，本机回环地址可用 HTTP。","Pick a preset or enter an OpenAI Chat Completions compatible URL. Use HTTPS remotely. Local loopback allows HTTP.","プリセットまたは OpenAI Chat Completions 互換 URL を指定します。外部は HTTPS、ローカルのループバックは HTTP も使用できます。")],
    [t("2 · 测试与保存","2 · Test and save","2 · テストと保存"),t("填写模型 ID 和 API Key。免认证的本地模型可留空密钥。按需填写角色偏好，选择「测试连接」，成功后选择「保存并聊天」。","Enter the model ID and API key. Leave the key blank for a local model without authentication. Set optional preferences, test the connection, then select Save & chat.","モデル ID とキーを入力します。認証不要のローカルモデルはキー不要です。話し方を設定して接続をテストし、保存して会話を開始します。")],
    [t("3 · 发送消息","3 · Messages","3 · 送信"),t("右键选择「和 Kurisu 聊天」。Enter 发送，Shift + Enter 换行。开启「逐字显示回复」可边生成边阅读，随时可停止。","Right-click and choose Chat with Kurisu. Enter sends and Shift + Enter adds a line. Stream replies to read as they arrive or stop at any time.","右クリックでチャットを開きます。Enter で送信、Shift + Enter で改行します。ストリーミング表示や途中停止が可能です。")],
    [t("数据与费用","Data and costs","データと料金"),t("测试和聊天可能产生费用。密钥由 Windows 加密保存在本机。发送时会附带近期对话和角色偏好。本机仅在内存保留最近十轮，清空、保存设置或退出程序会重置会话。服务商可能保留请求。","Tests and chats may incur charges. Windows encrypts the key locally. Recent messages and preferences go to the provider, who may retain them. Up to ten turns stay in memory until you clear chat, save chat settings or quit.","テストと会話で課金される場合があります。キーは Windows で暗号化されます。直近の会話と設定は送信先で保存される場合があります。最大10往復をメモリに保持し、消去、チャット設定の保存、終了でリセットします。")]
  ],'ai');
  group(t("额度来源与查询","Usage sources and balances","利用枠の設定と確認"),[
    [t("查询步骤","Check usage","確認手順"),t("在「额度来源」选择服务，按提示填写查询密钥。测试查询后选择「保存来源」。右键桌宠或托盘图标，选择「查看额度」。查询密钥与聊天密钥分别保存。","Choose a usage source and supply its key if required. Test and save the source. Right-click Kurisu or the tray icon and select View Usage. Chat and usage keys are separate.","利用枠の設定でサービスを選び、必要なキーを入力します。テストして保存後、右クリックまたはトレイで確認できます。チャット用キーとは別です。")],
    [t("ChatGPT / Codex","ChatGPT / Codex","ChatGPT / Codex"),t("安装 Codex 并用 ChatGPT 账号登录后，可查看 5 小时和每周剩余百分比。仅登录 ChatGPT 网页或客户端无法查询。","Install Codex and sign in with ChatGPT to see remaining five-hour and weekly percentages. Signing in to ChatGPT alone is insufficient.","Codex をインストールして ChatGPT アカウントでログインすると、5時間・週間の残り割合を確認できます。ChatGPT 単体では取得できません。")],
    [t("DeepSeek / OpenRouter","DeepSeek / OpenRouter","DeepSeek / OpenRouter"),t("DeepSeek 显示可用余额及币种。OpenRouter 显示当前密钥的剩余消费上限。「未设密钥上限」不代表账户有无限余额。","DeepSeek reports the available balance and currency. OpenRouter shows the remaining key cap. An uncapped key does not imply unlimited account credit.","DeepSeek は残高と通貨、OpenRouter はキーの残り利用枠を表示します。キー上限なしでも残高は有限です。")],
    [t("自定义接口","Custom endpoint","カスタム API"),t("使用返回 JSON 的 GET 接口。例如返回 {\"data\":{\"balance\":12}}，剩余量字段填 data.balance，总量字段留空。若接口返回总量和已用量，分别填入对应字段，程序会计算差值。","Use a GET endpoint returning JSON. For {\"data\":{\"balance\":12}}, set the field to data.balance and leave total blank. For total and used values, enter both paths to calculate the difference.","GET で JSON を取得します。{\"data\":{\"balance\":12}} なら data.balance を指定し、総量は空欄にします。総量と使用量がある場合は両方を指定すると差を計算します。")]
  ],'quota');
  group(t("显示、隐藏与退出","Visibility and exit","表示・非表示と終了"),[
    ['Ctrl + Alt + P',t('切换显示或隐藏，也可用系统托盘菜单操作。全屏游戏模式开启时，进入全屏自动隐藏，退出全屏自动恢复。','Toggle visibility here or from the tray. Fullscreen Game Mode hides Kurisu during fullscreen sessions and restores her afterwards.','トレイからも表示を切り替えられます。全画面ゲームモードでは全画面表示中は隠れ、解除すると戻ります。')],
    [t('系统托盘','System tray','タスクトレイ'),t('右键任务栏通知区域的 Kurisu 图标，可打开管理器、显示或隐藏桌宠、切换全屏游戏模式、查看额度或退出。快捷键冲突时也可从这里恢复。','Right-click the Kurisu tray icon for the manager, show/hide, fullscreen mode, usage or exit. Use it to restore Kurisu if the shortcut is taken.','トレイの Kurisu を右クリックして管理画面、表示切替、全画面モード、利用枠、終了を選べます。ショートカットが競合した場合もここから再表示できます。')],
    [t('双击鼠标中键','Double middle-click','中央ボタンをダブルクリック'),t('在桌宠身上双击滚轮，或选择托盘菜单 Exit，可退出整个程序。关闭管理窗口不会退出桌宠。','Double-click the wheel on Kurisu or choose Exit from the tray to quit. Closing the manager keeps Kurisu running.','Kurisu の上でホイールを2回押すか、トレイの「終了」を選びます。管理画面を閉じても Kurisu は動き続けます。')]
  ]);
  group(t("常见问题与排查","Troubleshooting","トラブルシューティング"),[
    [t("找不到桌宠","Kurisu is missing","表示されない"),t("先退出全屏应用，再按 Ctrl + Alt + P。若快捷键被占用，请在系统托盘右键 Kurisu 图标，选择显示桌宠。","Leave fullscreen and press Ctrl + Alt + P. If the shortcut is in use, right-click the tray icon to show Kurisu.","全画面表示を解除し Ctrl + Alt + P を押します。競合時はトレイから再表示します。")],
    [t("没有随机动画","No random actions","自動再生されない"),t("检查「设置」中的随机动画间隔，取消「仅手动播放」。确认「动画管理」中至少启用一个动作。","Turn off Manual only in Settings and enable at least one action in Actions.","設定で手動再生のみを解除し、アクションを1つ以上有効にします。")],
    [t("额度显示暂无","Usage unavailable","残量が不明"),t("Codex 请检查登录状态和网络。其他服务请核对查询地址、密钥权限和字段路径。聊天连接成功并不保证服务支持余额查询。","For Codex, check sign-in and connectivity. Otherwise verify the query URL, key permissions and field paths. Chat access does not guarantee a balance API.","Codex はログインと通信状態を確認します。他のサービスは URL、キー権限、項目名を確認してください。チャット対応でも残高 API がない場合があります。")]
  ]);
  let previous;
  function filterGuide(){
    const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
    const q=normalize(search.value);
    if(q&&!previous)previous=chapters.map(c=>c.box.open);
    quick.hidden=!!q;
    let count=0;
    chapters.forEach(({box,title,entries},i)=>{
      for(const entry of entries){
        entry.hidden=!!q&&!normalize(title+entry.textContent).includes(q);
        if(!entry.hidden)count++;
      }
      box.hidden=entries.every(row=>row.hidden);
      box.open=q?!box.hidden:(previous?.[i]??i===0);
    });
    if(!q)previous=null;
    expand.disabled=!count;
    info.textContent=!q?t('请在角色图像上操作。透明区域和动画特效不响应点击。','Use the character itself. Clicks pass through transparent areas and effects.','キャラクターの上で操作してください。透明部分や演出はクリックを通します。'):
      count?t('匹配条目 · ','Matching entries · ','検索結果 · ')+count:
      t('未找到相关条目。请尝试“换装”“额度”或“Chrome”。','No results. Try “outfit”, “usage” or “Chrome”.','該当なし。「着替え」「利用枠」「Chrome」などで検索してください。');
    page.scrollTop=0;sync();
  }
  search.oninput=filterGuide;
  search.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();search.value='';filterGuide();}};
  filterGuide();
}
function render(){
  page.replaceChildren();
  if(!state){status('无法加载桌宠配置 / Kurisu configuration unavailable',true);return;}
  document.documentElement.lang=state.language;
  const titles={settings:t('设置','Settings','設定'),actions:t('动画管理','Actions','アクション'),websites:t('网站管理','Websites','サイト管理'),guide:t('使用说明','User guide','使い方')};
  titles.quota=t('额度来源','Usage source','利用枠の設定');
  titles.ai=t('AI 对话','AI chat','AI チャット');
  for(const b of document.querySelectorAll('nav button')){
    const key=b.dataset.page;
    b.querySelector('span').textContent=titles[key];
    b.setAttribute('aria-current',tab===key?'page':'false');
    b.onclick=()=>{if(['ai','quota'].includes(key)&&tab===key)return;tab=key;render();};
  }
  $('#author span').textContent=t('作者主页','Creator profile','作者のプロフィール');
  $('#author').hidden=!state.authorUrl;
  $('#author').title=state.authorUrl||'';
  $('#author').onclick=()=>api.openAuthor().catch(()=>status(t('无法打开作者主页','Could not open creator profile','作者のプロフィールを開けませんでした'),true));
  $('footer p').textContent=t('显示 / 隐藏桌宠','Show / hide Kurisu','表示 / 非表示');
  $('h1').textContent=titles[tab];
  page.className=tab==='actions'?'library':'';
  page.scrollTop=0;
  if(tab==='quota')return quotaSettings();
  if(tab==='ai')return aiSettings();
  if(tab==='guide')return guide();
  ({settings,actions,websites})[tab]();
  status(t('更改自动保存','Changes save automatically','変更は自動保存されます'));
}
api.onChange(next=>{
  if(!state || !next)return;
  state.size=next.size;
  state.fullscreen=next.fullscreen;
  if($('#size') && document.activeElement!==$('#size')){
    $('#size').value=state.size;
    $('#size').oninput();
  }
  if($('#fullscreen'))$('#fullscreen').checked=state.fullscreen;
});
api.read().then(data=>{state=data;render();}).catch(()=>status('无法读取设置 / Settings unavailable',true));
