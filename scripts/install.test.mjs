import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const chrome = 'https://chromewebstore.google.com/detail/youtube-watch-stats/njeffekcpmmllcaiofokpcgpadcckknj';
const firefox = '/support/#firefox';
const unavailable = 'https://addons.mozilla.org/en-US/firefox/addon/youtube-watch-stats/';
const page = path => readFileSync(new URL('../' + path + 'index.html', import.meta.url), 'utf8');

test('both install groups link to the available Chrome store and Firefox status', () => {
  const home = page('');
  const groups = [...home.matchAll(/<div class="installs">([\s\S]*?)<\/div>/g)];
  assert.equal(groups.length, 2);
  for (const [, group] of groups) {
    assert.deepEqual([...group.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [chrome, firefox]);
    assert.match(group, /Firefox · Coming soon/);
  }
  const metadata = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(metadata.downloadUrl, [chrome]);
  assert.equal(metadata.softwareVersion, '2.5');
});

test('every public rollout page distinguishes the pending release from v2.5', () => {
  for (const route of ['', 'support/', 'whatsnew/']) {
    const html = page(route);
    assert.match(html, /v?2\.5/);
    assert.match(html, /coming soon/i);
    assert.ok(!html.includes(unavailable), route);
  }
  assert.match(page('support/'), /id="firefox"/);
});

test('Firefox-aware install ordering preserves the status link and truthful labels', () => {
  const chromeLink = {href: chrome, className: 'button primary', textContent: 'Add to Chrome', setAttribute() {}};
  const firefoxLink = {href: firefox, className: 'button secondary', textContent: 'Firefox · Coming soon'};
  const group = {
    first: chromeLink,
    querySelector(selector) { return selector.includes('chrome') ? chromeLink : firefoxLink; },
    prepend(link) { this.first = link; }
  };
  const js = readFileSync(new URL('../assets/install.js', import.meta.url), 'utf8');
  runInNewContext(js, {navigator: {userAgent: 'Firefox/153.0'}, document: {querySelectorAll: () => [group]}});
  assert.equal(group.first, firefoxLink);
  assert.equal(firefoxLink.href, firefox);
  assert.equal(firefoxLink.textContent, 'Firefox · Coming soon');
  assert.equal(chromeLink.href, chrome);
  assert.equal(chromeLink.textContent, 'Chrome v2.5');
});
