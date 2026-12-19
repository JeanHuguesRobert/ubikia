import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSubstackDraft} from '../src/publication/substack-renderer.js';
const source={repository:'owner/repo',revision:'a'.repeat(40),path:'note.md'};
const make=body=>renderSubstackDraft('---\ntitle: "Titre"\nsubtitle: "Sous-titre"\n---\n'+body,source);
test('browser renderer reuses AST, preserves hierarchy and escapes text',()=>{
 const r=make('# Titre\n\n## H2\n\n**Gras** & <script>\n\n> citation\n\n- [Lien](https://example.org/a?x=1&y=2)\n- *italique*');
 assert.equal(r.title,'Titre');assert.equal(r.subtitle,'Sous-titre');
 assert.equal(r.html,'<h2>H2</h2>\n<p><strong>Gras</strong> &amp; &lt;script&gt;</p>\n<blockquote><p>citation</p></blockquote>\n<ul><li><p><a href="https://example.org/a?x=1&amp;y=2">Lien</a></p></li><li><p><em>italique</em></p></li></ul>');
 assert.equal(r.publication,'not_submitted');assert.match(r.html_sha256,/^[a-f0-9]{64}$/);
});
test('preserves a nonredundant H1, refuses unsafe URLs and invalid source references',()=>{
 assert.match(make('# Different').html,/<h1>Different<\/h1>/);
 assert.throws(()=>make('[bad](javascript:alert)'),/substack_link_unsupported/);
 assert.throws(()=>renderSubstackDraft('x',{...source,path:'../secret.md'}),/source_identity_invalid/);
});
