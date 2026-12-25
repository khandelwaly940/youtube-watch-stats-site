import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const config = 'config/contact.json';
const current = JSON.parse(read(config));
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const options = args.filter(arg => arg !== '--dry-run');
const check = options.length === 1 && options[0] === '--check';
if (!check && (options.length !== 2 || options[0] !== '--email')) {
  throw Error('Use --check or --email name@example.com [--dry-run]');
}
const old = current.supportEmail;
const next = check ? old : options[1];
// Only plain mailbox addresses safe in both HTML text and mailto links.
for (const email of [old, next]) {
  if (typeof email !== 'string' || email.length > 254 || email.split('@')[0].length > 64 ||
      !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email)) {
    throw Error('Expected a plain email address, without spaces or mail headers.');
  }
}

const pages = {'index.html':1, '404.html':1, 'support/index.html':3,
  'privacy/index.html':3, 'whatsnew/index.html':1, 'donate/index.html':1};
const changes = new Map();
for (const [path, count] of Object.entries(pages)) {
  const html = read(path);
  const links = [...html.matchAll(/mailto:([^?"'\s>]+)/gi)];
  if (!links.length || links.some(match => match[1] !== old) || html.split(old).length !== count + 1) {
    throw Error('Contact drift in ' + path + '. Check the page before updating.');
  }
  changes.set(path, html.replaceAll(old, next));
}
console.log('Checked six pages:', old, '→', next);
if (check || dry || old === next) process.exit(0);
changes.set(config, JSON.stringify({...current, supportEmail:next}, null, 2) + '\n');
const originals = new Map();
try {
  for (const [path, text] of changes) {
    originals.set(path, read(path));
    writeFileSync(new URL(path, root), text);
    if (read(path) !== text) throw Error('Write verification failed: ' + path);
  }
} catch (error) {
  for (const [path, text] of originals) {
    if (read(path) !== text) writeFileSync(new URL(path, root), text);
  }
  throw error;
}
console.log('Updated locally. Review and publish the website, then check both store dashboard contact fields.');
