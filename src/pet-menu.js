const api = window.desktopPet;
const usage = document.querySelector('aside');
const menu = document.querySelector('main');
const action = document.getElementById('action');
const picker = document.getElementById('picker');
const filter = document.getElementById('filter');
const clips = document.getElementById('clips');
const params=new URLSearchParams(location.search);
const lang=params.get('lang')||'zh';
const labels=kurisuLocale(lang);
document.documentElement.lang=lang;
for(const btn of menu.querySelectorAll('button')){
  btn.lastChild.textContent=labels[btn.id];
  btn.title=labels[btn.id];
}
menu.setAttribute('aria-label',labels.open);
picker.setAttribute('aria-label',labels.action);
clips.setAttribute('aria-label',labels.action);
document.querySelector('#back').setAttribute('aria-label',labels.back);
document.querySelector('#back').nextSibling.textContent=labels.action;
filter.placeholder=labels.search;
filter.setAttribute('aria-label',labels.search);
usage.setAttribute('aria-label',labels.usage);
usage.querySelectorAll('span').forEach((el,i)=>el.textContent=i?labels.week:labels.hour);
clips.dataset.empty=labels.none;
let names = [];
api.onActions(items => {
  names = items.sort((a,b) => labels.title(a).localeCompare(labels.title(b),lang,{numeric:true}));
  action.hidden = !names.length;
});
function populate() {
  const query = filter.value.trim().toLowerCase();
  const matches = names.filter(name => labels.title(name).toLowerCase().includes(query));
  document.getElementById('count').value = matches.length;
  clips.replaceChildren(...matches.map(name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = labels.title(name);
    const label = document.createElement('span');
    label.textContent = labels.title(name);
    button.append(label);
    button.onclick = () => api.chooseMenu('play',name);
    return button;
  }));
  clips.scrollTop = 0;
}
function showPicker(open) {
  api.chooseMenu('browse',open);
  menu.hidden = open;
  picker.hidden = !open;
  if (open) {
    filter.value = '';
    populate();
    filter.focus();
  } else action.focus();
}
action.onclick = () => showPicker(true);
document.getElementById('back').onclick = () => showPicker(false);
filter.oninput = populate;
filter.onkeydown = event => {
  if (event.isComposing) return;
  if (event.key === 'Enter') clips.firstElementChild?.click();
  if (event.key === 'ArrowDown') clips.firstElementChild?.focus();
};
function displayUsage(values) {
  document.querySelector('main').hidden = true;
  usage.hidden = false;
  if(values && typeof values==='object' && !Array.isArray(values)){
    usage.classList.add('provider');
    const name=document.createElement('span'),amount=document.createElement('strong');
    name.textContent=values.source==='openrouter'?'OpenRouter · '+({zh:'密钥',ja:'キー',en:'Key'}[lang]||'Key'):values.name||'AI';
    amount.textContent=quotaText(values,lang);
    usage.classList.toggle('error',!!values.error);
    usage.replaceChildren(name,amount);
    for(const el of [name,amount]){
      for(let px=14;el.scrollWidth>el.clientWidth&&px>=9;px--)el.style.fontSize=px+'px';
    }
    return;
  }
  if (values === 'install') {
    usage.classList.add('install');
    usage.textContent=labels.installUsage;
    return;
  }
  usage.querySelectorAll('strong').forEach((field, index) => {
    field.textContent = !values ? '…' : values[index] == null ? labels.unavailable : values[index] + '%';
  });
}
api.onUsage(displayUsage);
if (params.get('mode')==='usage') displayUsage(null);
usage.addEventListener('click', () => api.chooseMenu('dismiss'));
document.getElementById('documents').onclick = () => api.chooseMenu('documents');
document.getElementById('usage').addEventListener('click', () => api.chooseMenu('usage'));
document.getElementById('open').addEventListener('click', () => api.chooseMenu('open'));
document.getElementById('chat').onclick = () => api.chooseMenu('chat');
document.getElementById('close').addEventListener('click', () => api.chooseMenu('close'));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  if (!picker.hidden) showPicker(false);
  else api.chooseMenu('dismiss');
});
