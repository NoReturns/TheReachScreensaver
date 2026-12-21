import { setTimeout as delay } from 'node:timers/promises';
import { writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export async function poll(callback, label, ms = 45_000) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    const result = await callback();
    if (result) return result;
    await delay(100);
  }
  throw new Error('Timed out: ' + label);
}

export async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  const listeners = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    for (const listener of listeners.get(message.method) ?? []) listener(message.params, message.sessionId);
    if (message.method === 'Runtime.exceptionThrown') events.push(message.params.exceptionDetails);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      const error = message.params.args.map(arg => arg.value ?? arg.description).join(' ');
      if (/Shader Error|WebGL context lost/i.test(error)) events.push(error);
    }
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    clearTimeout(request.timer);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  socket.addEventListener('close', () => {
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(new Error('Debugging socket closed'));
    }
    pending.clear();
  });
  const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => {
      pending.delete(key);
      reject(new Error('Timed out: ' + method));
    }, 12_000);
    pending.set(key, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: key, method, params, sessionId }));
  });
  return { call, events, close: () => socket.close(), on(method, listener) {
    const callbacks = listeners.get(method) ?? new Set();
    callbacks.add(listener);
    listeners.set(method, callbacks);
    return () => callbacks.delete(listener);
  } };
}

export async function evaluate(cdp, expression, sessionId) {
  const response = await cdp.call('Runtime.evaluate',
    { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  return response.result.value;
}

export async function screenshot(cdp, path, sessionId) {
  const response = await cdp.call('Page.captureScreenshot',
    { format: 'jpeg', quality: 90, fromSurface: true, captureBeyondViewport: false }, sessionId);
  await writeFile(path, Buffer.from(response.data, 'base64'));
}

const exec = promisify(execFile);
export async function gpuSample() {
  try {
    const { stdout } = await exec('nvidia-smi.exe',
      ['--query-gpu=memory.used,memory.total,utilization.gpu', '--format=csv,noheader,nounits'],
      { windowsHide: true, timeout: 3000 });
    const [usedMib, totalMib, utilization] = stdout.trim().split(',').map(Number);
    return { usedMib, totalMib, utilization };
  } catch (error) {
    return { error: error.message };
  }
}
