import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const chrome = 'https://chromewebstore.google.com/detail/youtube-watch-stats/njeffekcpmmllcaiofokpcgpadcckknj';
const firefox = 'https://addons.mozilla.org/en-US/firefox/addon/youtube-watch-stats/';
const page = path => readFileSync(new URL('../' + path + 'index.html', import.meta.url), 'utf8');

test('both install groups and product metadata link directly to the same stores', () => {
  const home = page('');
  const groups = [...home.matchAll(/<div class="installs">([\s\S]*?)<\/div>/g)];
  assert.equal(groups.length, 2);
  for (const [, group] of groups) {
    assert.deepEqual([...group.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [chrome, firefox]);
  }
  const metadata = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(metadata.downloadUrl, [chrome, firefox]);
  assert.equal(metadata.softwareVersion, '3.0');
});

test('support and release notes point to Mozilla, not rollout placeholders', () => {
  for (const route of ['support/', 'whatsnew/']) {
    assert.ok(page(route).includes('href="' + firefox + '"'), route);
  }
  for (const route of ['', 'support/', 'whatsnew/']) {
    assert.doesNotMatch(page(route), /Store releases pending|currently offers v2\.5|\/support\/#firefox|Check availability/i);
  }
});
