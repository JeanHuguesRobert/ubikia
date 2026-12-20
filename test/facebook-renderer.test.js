import test from 'node:test';
import assert from 'node:assert/strict';
import { renderFacebookPlain } from '../src/publication/facebook-renderer.js';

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
