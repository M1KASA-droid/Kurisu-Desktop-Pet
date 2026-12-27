const http = require('node:http');
const { randomUUID } = require('node:crypto');

function createBridge(port = 49371) {
  const origin = 'chrome-extension://ibffincnficlimgkneofcncekfhganof';
  let listener;
  let connected = false;
  const queue = [];
  const pending = new Map();
  function dispatch() {
    if (!listener || !queue.length) return;
    const job = queue.shift();
    const response = listener;
    listener = null;
    clearTimeout(job.timer);
    pending.set(job.token, job);
    // Once delivered, never launch a second copy on a missing acknowledgement.
    job.timer = setTimeout(() => finish(job.token, false), 5000);
    response.end(JSON.stringify({id:job.id, token:job.token}));
  }
  function finish(token, ok) {
    const job = pending.get(token);
    if (!job) return;
    clearTimeout(job.timer);
    pending.delete(token);
    if (ok) job.resolve(true);
    else job.reject(Error('Chrome did not confirm tab activation'));
  }
  const server = http.createServer((req, res) => {
    if (req.method !== 'POST' || req.headers.origin !== origin ||
        req.headers.host !== '127.0.0.1:' + server.address().port) {
      res.writeHead(403).end();
      return;
    }
    if (req.url === '/next') {
      connected = true;
      if (listener) {
        res.writeHead(409).end();
        return;
      }
      listener = res;
      const timer = setTimeout(() => res.writeHead(204).end(), 20000);
      res.once('close', () => {
        clearTimeout(timer);
        if (listener === res) listener = null;
      });
      dispatch();
      return;
    }
    const match = req.url.match(/^\/(ok|failed)\/([a-f0-9-]{36})$/);
    if (match) finish(match[2], match[1] === 'ok');
    res.writeHead(match ? 204 : 404).end();
  });
  server.on('error', error => console.warn('Chrome tab bridge unavailable:', error.code));
  server.listen(port, '127.0.0.1').unref();
  function activate(id) {
    return new Promise((resolve, reject) => {
      const job = {id, token:randomUUID(), resolve, reject};
      queue.push(job);
      job.timer = setTimeout(() => {
        queue.splice(queue.indexOf(job), 1);
        resolve(false);
      }, connected ? 3500 : 1800);
      dispatch();
    });
  }
  return {activate, server};
}
module.exports = {createBridge};
