import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, cpSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

test('static contact update is reversible, validates input and preserves subjects', t => {
  const dir = mkdtempSync(join(tmpdir(), 'contact-test-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const pages = ['index.html','404.html','support/index.html','privacy/index.html','donate/index.html','whatsnew/index.html'];
  const script = 'scripts/update-contact.mjs';
  const config = 'config/contact.json';
  for (const file of [script,config,...pages]) cpSync(new URL('../'+file,import.meta.url),join(dir,file));
  const read = file => readFileSync(join(dir,file),'utf8');
  const run = (...args) => execFileSync(process.execPath,[script,...args],{cwd:dir,stdio:'pipe'});
  const original = JSON.parse(read(config)).supportEmail;
  const before = pages.map(read);
  const next = 'help+contact@example.test';
  run('--email',next,'--dry-run');
  assert.throws(()=>run('--email','user@example.test?subject=oops'));
  assert.deepEqual(pages.map(read),before);
  run('--email',next);
  run('--check');
  assert.deepEqual(pages.map(read),before.map(html=>html.replaceAll(original,next)));
  run('--email',original);
  assert.deepEqual(pages.map(read),before);
});
