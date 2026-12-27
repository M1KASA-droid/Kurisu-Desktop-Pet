const endpoint = 'http://127.0.0.1:49371/';
const targets = fetch(chrome.runtime.getURL('targets.json')).then(response => response.json());

async function activate(id) {
  const sites = await targets;
  if (!Object.hasOwn(sites, id)) throw Error('Unknown shortcut');
  const url = sites[id];
  const windows = (await chrome.windows.getAll({windowTypes:['normal']})).filter(w => !w.incognito);
  const current = windows.find(w => w.focused) || windows[0];
  if (!current) {
    await chrome.windows.create({url});
    return;
  }
  let window = current;
  if (id !== 'chrome') {
    const tabs = (await chrome.tabs.query({url: url + '*'}))
      .filter(t => windows.some(w => w.id === t.windowId));
    // Prefer the exact homepage, then the most recently used page on the site.
    tabs.sort((a,b) => Number(b.url === url) - Number(a.url === url)
      || (b.lastAccessed || 0) - (a.lastAccessed || 0));
    if (tabs.length) {
      const tab = tabs[0];
      window = windows.find(w => w.id === tab.windowId);
      await chrome.tabs.update(tab.id, {active:true});
    } else {
      await chrome.tabs.create({windowId:window.id, url, active:true});
    }
  }
  if (window.state === 'minimized') await chrome.windows.update(window.id, {state:'normal'});
  await chrome.windows.update(window.id, {focused:true});
}

// Only shortcut IDs travel over loopback. Never send tab data or accept external URLs.
let running = false;
async function listen() {
  if (running) return;
  running = true;
  try {
    for (;;) {
      const response = await fetch(endpoint + 'next', {method:'POST', redirect:'error',
        signal:AbortSignal.timeout(25000)});
      if (response.status === 204) continue;
      if (!response.ok) break;
      const {id, token} = await response.json();
      if (!/^[a-f0-9-]{36}$/.test(token)) break;
      let status = 'ok';
      try { await activate(id); } catch { status = 'failed'; }
      await fetch(endpoint + status + '/' + token, {method:'POST', redirect:'error', signal:AbortSignal.timeout(3000)});
    }
  } catch {
    // The pet may be closed. The alarm also wakes a suspended worker.
    setTimeout(listen, 1500);
  } finally { running = false; }
}
chrome.alarms.onAlarm.addListener(listen);
chrome.runtime.onStartup.addListener(listen);
chrome.runtime.onInstalled.addListener(listen);
chrome.alarms.create('reconnect', {periodInMinutes:1});
listen();
