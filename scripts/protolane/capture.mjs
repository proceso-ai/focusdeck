// Screenshots of the running preview for checkpoint, variants and handover: system Chrome, headless, over DevTools.
// With signIn "supabase" or "form" in protolane.config.json, signs in as PROTOTYPE_EMAIL / PROTOTYPE_PASSWORD from the app's
// env file ("form": through the app's own page at signInPath, never registering); credentials are never printed. With "sso",
// prototype mode fakes the session, and a stored session in sessionFile (git-ignored) is loaded first if one exists.
// `problem` is one line naming why a screenshot shows the sign-in page and the fix. Throws an Error with one plain
// sentence when Chrome is missing or does not start.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { appDir, config, fromRoot, root } from './config.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const chromes = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

function envFile() {
  const file = join(appDir, config.env);
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  return (key) => process.env[key] ?? text.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1]?.trim();
}

const credentials = `PROTOTYPE_EMAIL and PROTOTYPE_PASSWORD in ${config.env}`;
const signInPath = config.signInPath ?? '/login';

export async function session() {
  if (config.signIn !== 'supabase') return null;
  const env = envFile();
  const [url, key, email, password] = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'PROTOTYPE_EMAIL', 'PROTOTYPE_PASSWORD'].map(env);
  if (!url || !key || !email || !password) return { problem: `${config.env} lacks VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, PROTOTYPE_EMAIL or PROTOTYPE_PASSWORD; add them` };
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }).catch(() => null);
  if (!response) return { problem: `Supabase at ${new URL(url).host} did not answer; check VITE_SUPABASE_URL in ${config.env}` };
  if (!response.ok) return { problem: `Supabase refused ${credentials} (HTTP ${response.status}); correct them or seed that test user again` };
  return { storageKey: `sb-${new URL(url).hostname.split('.')[0]}-auth-token`, value: JSON.stringify(await response.json()) };
}

export function storedSession(now = Date.now()) {
  if (config.signIn !== 'sso' || !config.sessionFile || !existsSync(fromRoot(config.sessionFile))) return null;
  if (spawnSync('git', ['check-ignore', '-q', config.sessionFile], { cwd: root }).status !== 0)
    return { problem: `${config.sessionFile} is not ignored by git, so the stored session was not used; run adopt again to add its ignore rule` };
  let saved;
  try {
    saved = JSON.parse(readFileSync(fromRoot(config.sessionFile), 'utf8'));
  } catch {
    return { problem: `the stored session in ${config.sessionFile} is not valid JSON; record it again` };
  }
  const expired = (saved.cookies ?? []).find((c) => c.expires > 0 && c.expires * 1000 < now);
  if (expired) return { problem: `the stored session in ${config.sessionFile} expired on ${new Date(expired.expires * 1000).toISOString().slice(0, 10)}; record it again` };
  return { cookies: saved.cookies ?? [], localStorage: saved.localStorage ?? {} };
}

function formCredentials() {
  if (config.signIn !== 'form') return null;
  const env = envFile();
  const [email, password] = ['PROTOTYPE_EMAIL', 'PROTOTYPE_PASSWORD'].map(env);
  return email && password ? { email, password } : { problem: `${config.env} has no PROTOTYPE_EMAIL and PROTOTYPE_PASSWORD; add a test account's` };
}

const landedProblems = {
  sso: (at) =>
    config.sessionFile && existsSync(fromRoot(config.sessionFile))
      ? `the app sent it to ${at} to sign in, so the stored session in ${config.sessionFile} has expired or is for another host; record it again`
      : `the app sent it to ${at} to sign in; on a design/ branch, make ${config.prototype}/session.ts answer the request the app makes to learn who is signed in`,
  supabase: (at) => `the app sent it to ${at}, so the session from ${credentials} was refused or expired; check them`,
  form: (at) => `the app sent it to ${at} after signing in; check ${credentials}`,
};

const rendered = `(() => {
  const badge = document.querySelector('[data-prototype-badge]')?.innerText ?? '';
  return document.readyState === 'complete' && document.body.innerText.replace(badge, '').trim().length > 0;
})()`;

const fillAndSubmit = ({ email, password }) => `(() => {
  const set = (el, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const secret = document.querySelector('input[type=password]');
  const login = secret?.form?.querySelector('input[type=email], input[name*=email i], input[name*=user i], input[type=text]');
  if (!secret || !login) return false;
  set(login, ${JSON.stringify(email)});
  set(secret, ${JSON.stringify(password)});
  secret.form.requestSubmit();
  return true;
})()`;

export async function openBrowser() {
  const chrome = chromes.find((path) => path && existsSync(path));
  if (!chrome) throw new Error('Screenshots need Google Chrome on this computer; setup installs it.');
  const profile = mkdtempSync(join(tmpdir(), 'protolane-capture-'));
  const child = spawn(
    chrome,
    ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'],
    {
      stdio: 'ignore',
    },
  );
  const exited = new Promise((resolve) => child.once('exit', resolve));
  const kill = () => child.kill();
  process.once('exit', kill);
  const quit = async () => {
    kill();
    await exited;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  };

  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) {
    await quit();
    throw new Error('Chrome did not start, so no screenshots were taken.');
  }
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let next = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const settle = pending.get(message.id);
    if (!settle) return;
    pending.delete(message.id);
    settle(message);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++next;
      pending.set(id, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)));
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const viewport = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  await send('Page.enable');
  await send('Runtime.enable');
  await viewport(1440, 900);
  const signIn = await session();
  const stored = storedSession();
  const form = formCredentials();
  const known = signIn?.problem ?? form?.problem ?? (config.signIn === 'manual' ? 'the kit cannot sign in to this app yet; set signIn in protolane.config.json (adopt skill, step 5)' : undefined);
  let problem = config.signIn === 'sso' ? undefined : known;
  let started = false;
  if (signIn?.storageKey)
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `localStorage.setItem(${JSON.stringify(signIn.storageKey)}, ${JSON.stringify(signIn.value)});`,
    });
  if (stored?.cookies?.length) await send('Network.setCookies', { cookies: stored.cookies });

  async function settled() {
    for (let i = 0; i < 60; i++) {
      if (await evaluate(rendered)) break;
      await sleep(250);
    }
    await sleep(1500);
  }
  async function signInByForm(url) {
    const page = new URL(signInPath, url);
    await send('Page.navigate', { url: page.href });
    await settled();
    if (!(await evaluate(fillAndSubmit(form)))) return `there is no email-and-password form at ${page.pathname}; set signInPath in protolane.config.json to the sign-in page`;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      if ((await evaluate('location.pathname')) !== page.pathname) return undefined;
    }
    return `signing in at ${page.pathname} failed; check ${credentials}`;
  }
  async function start(url) {
    started = true;
    if (stored?.localStorage)
      await send('Page.addScriptToEvaluateOnNewDocument', {
        source: `if (location.origin === ${JSON.stringify(new URL(url).origin)}) for (const [k, v] of Object.entries(${JSON.stringify(stored.localStorage)})) localStorage.setItem(k, v);`,
      });
    if (form?.email) problem = await signInByForm(url);
  }
  async function landed(url) {
    if (problem || config.signIn === 'none') return;
    const at = new URL(await evaluate('location.href'));
    const page = new URL(url);
    if (at.origin === page.origin && (at.pathname !== signInPath || page.pathname === signInPath)) return;
    problem = stored?.problem ?? landedProblems[config.signIn]?.(at.origin === page.origin ? at.pathname : at.host);
  }
  const png = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');

  return {
    get problem() {
      return problem && `screenshots show the sign-in page: ${problem}`;
    },
    async shot(url, { click } = {}) {
      if (!started) await start(url);
      await send('Page.navigate', { url });
      await settled();
      await landed(url);
      if (click) {
        await evaluate(`document.querySelector(${JSON.stringify(click)})?.click()`);
        await sleep(1000);
      }
      return png();
    },
    async sideBySide(shots) {
      const width = 720;
      const figures = shots
        .map(
          ({ label, image }) =>
            `<figure><figcaption>${label}</figcaption><img width="${width}" src="data:image/png;base64,${image.toString('base64')}"></figure>`,
        )
        .join('');
      await viewport(shots.length * (width + 32) + 32, 560);
      await send('Page.navigate', { url: 'about:blank' });
      const { frameTree } = await send('Page.getFrameTree');
      await send('Page.setDocumentContent', {
        frameId: frameTree.frame.id,
        html: `<body style="margin:0;padding:16px;display:flex;gap:32px;background:white;font:600 20px system-ui">${figures}</body>
          <style>figure{margin:0}figcaption{margin:8px 0 12px}img{border:1px solid silver;border-radius:8px}</style>`,
      });
      await sleep(500);
      const image = await png();
      await viewport(1440, 900);
      return image;
    },
    close: quit,
  };
}
