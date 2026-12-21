import test from 'node:test';
import assert from 'node:assert/strict';
import { renderFacebookPlain, renderFacebookEnriched } from '../src/publication/facebook-renderer.js';

test('neutral fixture: headings, emphasis, spacing, numbers, links and accents', () => {
  const input = '# Jardin partagé\n\n## Étapes\n\n**Préparer** la terre et *arroser*.\n\n1. Semer\n2. Observer\n\n- Graines\n- Eau\n\n[Guide](https://example.org/guide)\nhttps://example.org/a/?x=1&y=2\n#Jardin';
  const expected = 'Jardin partagé\n\nÉtapes\n\nPréparer la terre et arroser.\n\n1. Semer\n2. Observer\n\n• Graines\n• Eau\n\nGuide (https://example.org/guide)\nhttps://example.org/a/?x=1&y=2\n#Jardin';
  const result = renderFacebookPlain(input);
  assert.equal(result.text, expected);
  assert.equal(result.publication, 'not_submitted');
  assert.match(result.text_sha256, /^[a-f0-9]{64}$/);
  assert.deepEqual(result, renderFacebookPlain(input));
});

test('preserves raw URL protocol and trailing slash; normalizes CRLF only', () => {
  assert.equal(renderFacebookPlain('https://example.org/\r\n\r\nÉté').text, 'https://example.org/\n\nÉté');
});

test('rejects unsupported blocks, metadata and non-http links', () => {
  for (const input of ['', '---\ntitle: Secret\n---\nBody', '```js\nx\n```', '![image](https://example.org/a)', '[unsafe](javascript:alert)']) {
    assert.throws(() => renderFacebookPlain(input));
  }
});

test('raw URL punctuation and asterisks survive byte for byte', () => {
  for (const url of ['https://example.org/a*b*c','https://example.org/a_(b).','https://example.org/a?x=1&y=2.']) {
    assert.equal(renderFacebookPlain(url).text, url);
  }
});

test('ambiguous and unsupported Markdown fails instead of changing meaning', () => {
  for (const input of ['2 * 3 * 4','**fort et *fin***','[**Guide**](https://example.org/)','[Wiki](https://example.org/a_(b))','Texte ![image](https://example.org/a)','Un _mot_','> citation','---']) {
    assert.throws(() => renderFacebookPlain(input), undefined, input);
  }
});

test('enriched headings, emphasis, accents, quotes and rules are deterministic', () => {
  const input = '# L’Ère des Robots\n\n## 1. Le constat\n\n**Été** et *hiver*.\n\n> Une citation.\n\n---\n\n- Une liste\n1. Un nombre';
  const result = renderFacebookEnriched(input);
  assert.equal(result.text, '𝗟’𝗘̀𝗿𝗲 𝗱𝗲𝘀 𝗥𝗼𝗯𝗼𝘁𝘀\n\n𝟭. 𝗟𝗲 𝗰𝗼𝗻𝘀𝘁𝗮𝘁\n\n𝗘́𝘁𝗲́ et ℎ𝑖𝑣𝑒𝑟.\n\n│ Une citation.\n\n──────────\n\n• Une liste\n1. Un nombre');
  assert.equal(result.text.normalize('NFKC'), 'L’Ère des Robots\n\n1. Le constat\n\nÉté et hiver.\n\n│ Une citation.\n\n──────────\n\n• Une liste\n1. Un nombre');
  assert.equal(result.profile, 'facebook.enriched');
  assert.equal(result.publication, 'not_submitted');
  assert.deepEqual(result, renderFacebookEnriched(input));
});

test('enriched preserves raw URLs, link destinations, hashtags, mentions, inline code and long spans', () => {
  const url = 'https://example.org/a*b*c?x=1';
  const input = '# Guide ' + url + '\n\n**#Robots @John 2026**\n\n## [Guide](https://example.org/abc)\n\n## `cogentia.js`\n\n**' + 'Long '.repeat(40).trim() + '**';
  const output = renderFacebookEnriched(input).text;
  assert.ok(output.includes(url));
  assert.ok(output.includes('#Robots @John 𝟮𝟬𝟮𝟲'));
  assert.ok(output.includes('Guide (https://example.org/abc)'));
  assert.ok(output.includes('cogentia.js'));
  assert.ok(output.endsWith('Long '.repeat(40).trim()));
});

test('enriched fails on unsupported syntax even when decorations could hide it', () => {
  for (const input of ['# Un _mot_', '**fort et *fin***', '![image](https://example.org/a)', '> > nested', '| a | b |', '```js\nx\n```']) {
    assert.throws(() => renderFacebookEnriched(input), undefined, input);
  }
});


test('enriched italic uses a complete serif alphabet with its exceptional h', () => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const input = '*' + alphabet + '*';
  const text = renderFacebookEnriched(input).text;
  assert.equal([...text].length, 52);
  assert.equal(text.normalize('NFKC'), alphabet);
  assert.ok(text.includes('ℎ'));
  assert.doesNotMatch(text, /[\u{1D455}\u{1D608}-\u{1D63B}]/u);
  const accented = 'Solstice d’hiver — 21 décembre 2026 : été, Noël, haïr, cœur, ça.';
  assert.equal(renderFacebookEnriched('*' + accented + '*').text.normalize('NFKC'), accented);
});
