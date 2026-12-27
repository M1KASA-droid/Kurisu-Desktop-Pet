const { execFile, spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { createInterface } = require('node:readline');
const { promisify } = require('node:util');

async function codexPath() {
  if (process.platform !== 'win32') return 'codex';
  for (const directory of (process.env.PATH || '').split(';')) {
    const file = path.join(directory, 'codex.exe');
    if (path.isAbsolute(file) && existsSync(file)) return file;
  }
  // Explorer may not inherit the PATH supplied by the Codex terminal.
  const shell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const { stdout } = await promisify(execFile)(shell, [
    '-NoProfile', '-NonInteractive', '-Command', '(Get-AppxPackage OpenAI.Codex).InstallLocation'
  ], { windowsHide: true, timeout: 5000 });
  const root = stdout.trim();
  const exe = path.join(root, 'app', 'resources', 'codex.exe');
  if (!path.isAbsolute(root) || !existsSync(exe)) {
    throw Object.assign(new Error('Codex not found'), {code:'CODEX_NOT_FOUND'});
  }
  return exe;
}

function formatUsage(limits) {
  const windows = [limits?.primary, limits?.secondary];
  return [[300, '5-hour limit'], [10080, 'Weekly limit']].map(([minutes, label]) => {
    const item = windows.find(w => w?.windowDurationMins === minutes);
    if (!Number.isFinite(item?.usedPercent)) return { label, remaining: null };
    const remaining = Math.min(100, Math.max(0, 100 - item.usedPercent));
    const reset = Number.isFinite(item.resetsAt) && item.resetsAt > 0
      ? 'Resets ' + new Date(item.resetsAt * 1000).toLocaleString('en-US', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }) + ' (local time)' : '';
    return { label, remaining: Number(remaining.toFixed(2)), reset };
  });
}

async function readUsage() {
  const executable = await codexPath();
  return new Promise((resolve, reject) => {
    const child = spawn(executable, ['app-server'], {
      windowsHide: true, stdio: ['pipe', 'pipe', 'ignore']
    });
    const lines = createInterface({ input: child.stdout });
    const timeout = setTimeout(() => finish(new Error('Usage query timed out')), 10000);
    let done = false;
    function finish(error, result) {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      lines.close();
      child.kill();
      if (error) reject(error);
      else resolve(result);
    }
    function send(id, method, params) {
      child.stdin.write(JSON.stringify({ id, method, params }) + '\n');
    }
    child.on('error', finish);
    child.stdin.on('error', finish);
    lines.on('error', finish);
    child.once('close', () => finish(new Error('Codex disconnected')));
    lines.on('line', line => {
      let response;
      try { response = JSON.parse(line); } catch { return; }
      if (!response || ![1, 2].includes(response.id)) return;
      if (response.error) return finish(new Error('Usage request failed'));
      if (response.id === 1) return send(2, 'account/rateLimits/read', {});
      const result = response.result;
      const limits = result?.rateLimitsByLimitId?.codex ?? result?.rateLimits;
      if (!limits) return finish(new Error('Missing limits'));
      finish(null, formatUsage(limits));
    });
    send(1, 'initialize', { clientInfo: { name: 'desktop_pet', version: require('../package.json').version } });
  });
}

module.exports = { readUsage, formatUsage };
